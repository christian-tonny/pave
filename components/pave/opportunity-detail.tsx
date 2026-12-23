'use client';

import { useState } from 'react';
import { Check, ExternalLink } from 'lucide-react';
import type { OpportunityMatch } from '@/lib/pave/opportunities';
import { nextStep } from '@/lib/pave/practice';

export function OpportunityDetail({ match, practice, onAnswer }: {
  match?: OpportunityMatch;
  practice: string[];
  onAnswer: (skill: string, answer: string) => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  if (!match) return <p>There isn’t enough information to check the gaps for this programme.</p>;
  const step = nextStep(match);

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
    <div className="mt-4 space-y-5">
      <p className="leading-relaxed text-pave-soft">{match.details}</p>
      {'skill' in step ? (
        <>
          <div>
            <h3 className="text-sm text-pave-soft">Still to check</h3>
            <p className="mt-1">{match.gaps.join(' · ')}</p>
          </div>
          <section className="rounded-xl bg-pave-paper border border-pave-line p-4">
            <p className="text-xs uppercase tracking-wider text-pave-clay">This week</p>
            {practice.includes(step.key) ? (
              <p role="status" className="mt-2 flex items-center gap-2">
                <Check className="w-5 h-5 text-pave-clay" /> {step.skill} exercise complete
              </p>
            ) : (
              <>
                <h3 className="mt-2 font-display text-xl">Practise {step.skill}</h3>
                <p className="mt-2 leading-relaxed">{step.prompt}</p>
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
            )}
          </section>
        </>
      ) : <p>You have all the skills listed here. Check the next intake with {match.org}.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <a href={match.source} target="_blank" rel="noopener noreferrer"
          className={`inline-flex min-h-[44px] items-center gap-2 pave-focus ${'skill' in step ? 'text-pave-clay' : 'rounded-full bg-pave-ink text-white px-5'}`}>
          {'skill' in step ? 'Programme details' : 'Check the next intake'} <ExternalLink className="w-4 h-4" />
        </a>
        <span className="text-pave-soft">Checked {new Date(match.checked).toLocaleDateString('en-GB', {timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})}</span>
      </div>
    </div>
  );
}
