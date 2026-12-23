import { isComplete } from './interview';
import { RESULT_VERSION } from './match';
import type { Answers } from './types';

/**
 * The interview is kept in the browser so that a refresh, a dropped connection or
 * a walk to a better signal never costs someone their answers.
 */
const ANSWERS_KEY = 'pave.interview.answers.v1';
const VERSION_KEY = 'pave.interview.version';

function answerKey(userId?: string) {
  return userId ? `pave.interview.draft.v${RESULT_VERSION}.${userId}` : ANSWERS_KEY;
}

function available(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export function loadAnswers(userId?: string): Answers {
  if (!available()) return {};
  try {
    const storedVersion = Number(window.localStorage.getItem(VERSION_KEY) ?? RESULT_VERSION);
    if (!userId && storedVersion !== RESULT_VERSION) {
      clearAnswers();
      return {};
    }
    const raw = window.localStorage.getItem(answerKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};

    // Be strict about the shape — a half-written value should not break the interview.
    const answers: Answers = {};
    for (const [questionId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
        answers[questionId] = value as string[];
      }
    }
    return answers;
  } catch {
    return {};
  }
}

export function saveAnswers(answers: Answers, userId?: string): boolean {
  if (!available()) return false;
  try {
    window.localStorage.setItem(answerKey(userId), JSON.stringify(answers));
    if (!userId) window.localStorage.setItem(VERSION_KEY, String(RESULT_VERSION));
    return true;
  } catch {
    return false;
  }
}

export function clearAnswers(userId?: string): void {
  if (!available()) return;
  try {
    window.localStorage.removeItem(answerKey(userId));
    window.localStorage.removeItem(skillsKey(userId));
    if (userId) return;
    window.localStorage.removeItem(VERSION_KEY);
  } catch {
    // Nothing to do.
  }
}

function skillsKey(userId?: string) {
  return 'pave.interview.skills.v1' + (userId ? '.' + userId : '');
}

export type GuestSkills = { skills: string[]; practice: string[]; responses?: Record<string, string> };

export function loadGuestSkills(userId?: string): GuestSkills {
  try {
    const data = JSON.parse(window.localStorage.getItem(skillsKey(userId)) ?? 'null');
    if (Array.isArray(data?.skills) && Array.isArray(data?.practice)
      && [...data.skills, ...data.practice].every(value => typeof value === 'string')) return data;
  } catch {
    // Blocked storage will also surface on the next write.
  }
  return { skills: [], practice: [] };
}

export function saveGuestSkills(profile: GuestSkills, userId?: string) {
  window.localStorage.setItem(skillsKey(userId), JSON.stringify(profile));
}

export function profileMode(signedIn: boolean, loading: boolean, user?: { hasPaths?: boolean; role?: string } | null) {
  if (loading || (signedIn && !user)) return 'loading';
  return signedIn && user?.hasPaths ? 'account' : 'local';
}

export async function moveGuestInterview(userId: string,
  finish: (args: { answers: Answers; importSkills: string[]; responses: Record<string, string> }) => Promise<boolean>) {
  const local = loadAnswers(userId);
  const owner = isComplete(local) ? userId : undefined;
  const answers = owner ? local : loadAnswers();
  if (!isComplete(answers)) return;
  const { skills, responses = {} } = loadGuestSkills(owner);
  const moved = await finish({ answers, importSkills: skills, responses });
  if (moved) clearAnswers(owner);
  return moved;
}
