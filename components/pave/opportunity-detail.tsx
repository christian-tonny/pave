'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ExternalLink } from 'lucide-react';
import type { OpportunityMatch } from '@/lib/pave/opportunities';
import { completedExercises, nextStep } from '@/lib/pave/practice';

export function actionLabel(match: OpportunityMatch) {
  if (match.action === 'closed') return 'Check for a new intake';
  if (match.action === 'learn') return 'Open the course';
  return 'Apply on the listing';
}

export function OpportunityDetail({ match, practice, onAnswer }: {
  match?: OpportunityMatch;
  practice: string[];
  onAnswer: (skill: string, answer: string) => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  if (!match) return <p>There isn’t enough information to check the gaps for this programme.</p>;
  const step = nextStep(match, practice);
  const completed = completedExercises(match, practice);

  async function submit(answer: string) {
    if (!('skill' in step) || busy) return;
    setBusy(true);
    try {
      setFeedback(await onAnswer(step.skill, answer) ? '' : step.hint);
    } catch {
      setFeedback('We couldn’t save this exercise. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-4">
      <p className="leading-relaxed text-pave-soft">{match.details}</p>
      {!!match.gaps.length && <div>
        <h3 className="text-sm text-pave-soft">{match.action === 'learn' ? 'Course topics to explore' : 'Skills to build'}</h3>
        <p className="mt-1">{match.gaps.join(' · ')}</p>
      </div>}
      <section aria-live="polite" className="rounded-xl bg-pave-paper border border-pave-line p-4">
        {completed > 0 && <p className="flex items-center gap-2 text-sm text-pave-forest">
          <Check className="w-4 h-4 shrink-0" /> {completed} of {match.gaps.length} exercises complete
        </p>}
        {'skill' in step ? (
          <>
            <h3 className="font-display text-xl mt-1">Practise {step.skill}</h3>
            <details className="text-sm">
              <summary className="cursor-pointer py-3 text-pave-clay pave-focus">Learn the basics</summary>
              <p className="mb-3 leading-relaxed">{step.learn}</p>
            </details>
            <p className="leading-relaxed">{step.prompt}</p>
            <div className="mt-4 space-y-2">
              {step.choices.map(choice => (
                <button type="button" key={choice} onClick={() => submit(choice)} disabled={busy}
                  className="block w-full min-h-[48px] rounded-xl border border-pave-line bg-white px-4 py-3 text-left hover:border-pave-clay pave-focus">
                  {choice}
                </button>
              ))}
            </div>
            {feedback && <p role="alert" className="mt-3 text-sm text-pave-clay">{feedback}</p>}
          </>
        ) : (
          <>
            <h3 className="mt-2 font-display text-xl">This week</h3>
            <p className="mt-2 leading-relaxed">{match.action === 'learn'
              ? 'Ask an instructor where you can practise under supervision.'
              : match.action === 'closed' ? 'Ask a mentor what to prepare for the next intake.'
              : 'Pick one example of your work. Ask a mentor to read it with you before you apply.'}</p>
            <Link href="/mentors" className="inline-flex min-h-[44px] items-center text-pave-clay underline underline-offset-4 pave-focus">
              Talk to a mentor
            </Link>
            <a href={match.source} target="_blank" rel="noopener noreferrer"
              className="mt-2 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-pave-ink text-white px-4 pave-focus">
              {actionLabel(match)} <ExternalLink className="w-4 h-4" />
            </a>
          </>
        )}
      </section>
    </div>
  );
}
