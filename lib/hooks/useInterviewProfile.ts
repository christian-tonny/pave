import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { isComplete } from '@/lib/pave/interview';
import { loadAnswers, moveGuestInterview, profileMode, saveAnswers, saveGuestSkills, loadGuestSkills } from '@/lib/pave/storage';
import type { Answers } from '@/lib/pave/types';

// users.current exists on both deployments. Do not subscribe to a new function
// until the signed-in user's backend has announced it.
export function useInterviewProfile() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { isLoading } = useConvexAuth();
  const account = useQuery(api.users.current, isSignedIn && !isLoading ? {} : 'skip');
  const mode = profileMode(!!isSignedIn, !isLoaded || (!!isSignedIn && isLoading), account);
  const path = useQuery(api.studentProfiles.myPath, mode === 'account' ? {} : 'skip');
  const finish = useMutation(api.studentProfiles.finishInterview);
  const userId = user?.id;
  const [restored, setRestored] = useState<{ owner?: string; answers: Answers }>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (mode === 'loading' || (mode === 'account' && path === undefined)) return;
    let active = true;
    async function restore() {
      if (userId && !path) {
        const imported = await moveGuestInterview(userId, mode === 'account' ? finish : async ({ answers }) => {
          if (isComplete(loadAnswers(userId))) return false;
          saveGuestSkills(loadGuestSkills(), userId);
          if (!saveAnswers(answers, userId)) throw new Error('Could not save the interview.');
          return true;
        });
        // A successful import can resolve before the subscription receives the path.
        // Let the next query result restore the page instead of starting a new interview.
        if (imported && mode === 'account') return;
      }
      if (active) setRestored({owner:userId, answers: loadAnswers(userId)});
    }
    restore().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [mode, userId, path, finish]);

  const local = mode === 'local';
  const ready = mode !== 'loading' && (local || path !== undefined) && restored && restored.owner === userId;
  const answers = ready ? (local ? restored.answers : path?.answers ?? restored.answers) : null;
  return { path, local, userId, answers, failed, finish };
}
