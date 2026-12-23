import { nextStep, verifyPractice } from "../lib/pave/practice";
import { opportunitiesFor, skillOptions } from "../lib/pave/opportunities";
import type { Id, Doc } from "./_generated/dataModel";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { scoreInterview } from "../lib/pave/match";

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser, getCurrentUserOrThrow } from "./users";

// Get student profile for current authenticated user
export const getCurrent = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    if (!user || user.role !== "student") {
      return null;
    }

    const profile = await ctx.db
      .query("studentProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    return profile;
  },
});

// Get student profile by user ID (for admins or public views)
export const getByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("studentProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    return profile;
  },
});

// Create or update student profile
export const upsert = mutation({
  args: {
    gradeLevel: v.string(),
    school: v.optional(v.string()),
    district: v.optional(v.string()),
    interests: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserOrThrow(ctx);

    if (user.role !== "student") {
      throw new Error("Only students can have student profiles");
    }

    // Check if profile exists
    const existing = await ctx.db
      .query("studentProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (existing) {
      // Update existing profile
      await ctx.db.patch(existing._id, {
        gradeLevel: args.gradeLevel,
        school: args.school,
        district: args.district,
        interests: args.interests,
      });
      return { profileId: existing._id, created: false };
    } else {
      // Create new profile
      const profileId = await ctx.db.insert("studentProfiles", {
        userId: user._id,
        gradeLevel: args.gradeLevel,
        school: args.school,
        district: args.district,
        interests: args.interests,
        careersExplored: 0,
        chatsCompleted: 0,
        chatsUpcoming: 0,
        assessmentsTaken: 0,
      });
      return { profileId, created: true };
    }
  },
});

// Increment career explored count
export const incrementCareersExplored = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserOrThrow(ctx);

    const profile = await ctx.db
      .query("studentProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (profile) {
      await ctx.db.patch(profile._id, {
        careersExplored: profile.careersExplored + 1,
      });
    }
  },
});

// Increment assessments taken
export const incrementAssessmentsTaken = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserOrThrow(ctx);

    const profile = await ctx.db
      .query("studentProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (profile) {
      await ctx.db.patch(profile._id, {
        assessmentsTaken: profile.assessmentsTaken + 1,
      });
    }
  },
});

function privateProfile(ctx: QueryCtx, userId: Id<"users">) {
  return ctx.db.query("pathProfiles").withIndex("by_user", q => q.eq("userId", userId)).unique();
}

export async function updatePath(ctx: MutationCtx, userId: Id<"users">,
  changes: Partial<Pick<Doc<"pathProfiles">, "interview" | "resultId" | "skills" | "practice">>) {
  const profile = await privateProfile(ctx, userId);
  if (profile) await ctx.db.patch(profile._id, changes);
  else await ctx.db.insert("pathProfiles", { userId, skills: [], ...changes });
}

export const finishInterview = mutation({
  args: {
    answers: v.record(v.string(), v.array(v.string())),
    importSkills: v.optional(v.array(v.string())),
    responses: v.optional(v.record(v.string(), v.string())),
  },
  handler: async (ctx, { answers, importSkills, responses }) => {
    const user = await getCurrentUserOrThrow(ctx);
    if (importSkills && await readPath(ctx)) return false;
    const { matches, completedAt } = scoreInterview(answers);
    const suggestions = matches.map(({ path: { id, title } }) => ({ id, title }));
    const skills = skillOptions.filter(skill => importSkills?.includes(skill));
    const practice: string[] = [];
    // Replay the answers in gap order. A browser's completion flags aren't proof.
    if (importSkills && responses) {
      for (const match of opportunitiesFor({ answers, skills }).matches ?? []) {
        for (const skill of match.gaps) {
          const step = nextStep(match, practice);
          if (!('skill' in step) || !verifyPractice(match, skill, responses[step.key], practice)) break;
          practice.push(step.key);
        }
      }
    }
    await updatePath(ctx, user._id, {
      interview: { answers, suggestions, completedAt },
      ...(importSkills && { skills, practice }),
    });
    return true;
  },
});

export function lastAssessment(ctx: QueryCtx, userId: Id<"users">) {
  return ctx.db.query("assessmentResults").withIndex("by_student", q => q.eq("studentId", userId))
    .order("desc").first();
}

export async function readPath(ctx: QueryCtx) {
  const user = await getCurrentUser(ctx);
  if (!user) return null;
  const profile = await privateProfile(ctx, user._id);
  // Older students already have results. They can use them without a retake.
  const result = profile?.resultId ? await ctx.db.get(profile.resultId) : await lastAssessment(ctx, user._id);
  const skills = profile?.skills ?? [];
  const practice = profile?.practice ?? [];
  if (profile?.interview && (!result || profile.interview.completedAt >= result.completedAt)) {
    return { ...profile.interview, skills, practice, resultId: null };
  }
  if (!result) return null;
  const suggestions = await Promise.all(result.careerMatches.slice(0, 3).map(async match => {
    const id = ctx.db.normalizeId("careers", match.careerId);
    const career = id && await ctx.db.get(id);
    return career && { id: career._id, title: career.title };
  }));
  return { resultId: result._id, answers: null, completedAt: result.completedAt,
    suggestions: suggestions.filter(item => item !== null), skills, practice };
}

export const myPath = query({ args: {}, handler: readPath });

export const saveSkills = mutation({
  args: { skills: v.array(v.string()) },
  handler: async (ctx, { skills }) => {
    const user = await getCurrentUserOrThrow(ctx);
    if (!await readPath(ctx)) throw new Error("Finish the assessment first.");
    if (skills.some(skill => !skillOptions.includes(skill))) throw new Error("Unknown skill.");
    await updatePath(ctx, user._id, { skills: [...new Set(skills)] });
  },
});

export const opportunities = query({
  args: { id: v.optional(v.string()) },
  handler: async (ctx, { id }) => opportunitiesFor(await readPath(ctx), id),
});

export const practise = mutation({
  args: { id: v.string(), skill: v.string(), answer: v.string() },
  handler: async (ctx, { id, skill, answer }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const path = await readPath(ctx);
    if (!path) throw new Error("Finish the assessment first.");
    const match = opportunitiesFor(path, id).matches?.[0];
    const key = verifyPractice(match, skill, answer, path.practice);
    if (!key) return false;
    if (!path.practice.includes(key)) {
      await updatePath(ctx, user._id, { practice: [...path.practice, key] });
    }
    return true;
  },
});
