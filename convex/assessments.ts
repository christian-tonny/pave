import { lastAssessment, updatePath } from "./studentProfiles";
import { canScoreAssessment, calculateProfileFromAnswers, getTop3RIASEC, matchStudentToCareers } from "../lib/assessment-algorithm";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser, getCurrentUserOrThrow } from "./users";

// Get all assessments (public)
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("assessments").collect();
  },
});

// Get assessment by ID (public)
export const getById = query({
  args: { id: v.id("assessments") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get current user's assessment results
// Returns empty array if not authenticated (public pages)
export const getResults = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    // Return empty array if not authenticated
    if (!user) {
      return [];
    }

    const results = await ctx.db
      .query("assessmentResults")
      .withIndex("by_student", (q) => q.eq("studentId", user._id.toString()))
      .order("desc")
      .collect();

    // Enrich with career details for top matches
    const enriched = await Promise.all(
      results.map(async (result) => {
        const topMatches = await Promise.all(
          result.careerMatches.map(async (match) => {
            const career = await ctx.db.get(match.careerId as any);
            return {
              ...match,
              career: career && 'title' in career && 'category' in career && 'shortDescription' in career
                ? {
                    _id: career._id,
                    title: career.title,
                    category: career.category,
                    shortDescription: career.shortDescription,
                    salaryMin: career.salaryMin,
                    salaryMax: career.salaryMax,
                    costAnalysis: career.costAnalysis
                      ? {
                          totalCostMin: career.costAnalysis.totalCostMin,
                          totalCostMax: career.costAnalysis.totalCostMax,
                        }
                      : undefined,
                  }
                : null,
            };
          })
        );
        return { ...result, careerMatches: topMatches };
      })
    );

    return enriched;
  },
});

// Save assessment result for current authenticated user
export const saveResult = mutation({
  args: {
    assessmentId: v.id("assessments"),
    answers: v.record(v.string(), v.number()),
    // Older clients calculate these too. Never trust their scores.
    careerMatches: v.optional(v.array(v.any())),
    scores: v.optional(v.any()),
  },
  handler: async (ctx, { assessmentId, answers }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const assessment = await ctx.db.get(assessmentId);
    if (!assessment || !canScoreAssessment(assessment)) {
      throw new Error("Could not score this assessment.");
    }
    const profile = calculateProfileFromAnswers(answers);
    const careers = await ctx.db.query("careers").collect();
    const matches = matchStudentToCareers(profile, careers, 25);
    if (!matches.length) throw new Error("Could not score any paths.");

    const resultId = await ctx.db.insert("assessmentResults", {
      assessmentId,
      studentId: user._id.toString(),
      answers,
      careerMatches: matches.map(({ topRIASEC, ...match }) => match),
      scores: { ...profile, topRIASEC: getTop3RIASEC(profile.riasec) },
      completedAt: Date.now(),
    });

    await updatePath(ctx, user._id, { resultId });
    await ctx.db.insert("analyticsEvents", {
      eventName: "assessment_completed",
      actorUserId: user._id,
      actorRole: user.role,
      metadata: {
        assessmentId,
        resultId,
      },
      createdAt: Date.now(),
    });

    return { resultId };
  },
});

// Delete assessment result (must belong to current user)
export const deleteResult = mutation({
  args: { resultId: v.id("assessmentResults") },
  handler: async (ctx, args) => {
    const user = await getCurrentUserOrThrow(ctx);

    // Verify the result belongs to the current user
    const result = await ctx.db.get(args.resultId);
    if (!result) {
      throw new Error("Result not found");
    }
    if (result.studentId !== user._id.toString()) {
      throw new Error("Unauthorized: You can only delete your own results");
    }

    await ctx.db.delete(args.resultId);
    const latest = await lastAssessment(ctx, user._id);
    await updatePath(ctx, user._id, { resultId: latest?._id });
    return { success: true };
  },
});
