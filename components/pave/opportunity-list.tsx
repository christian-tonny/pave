'use client';

import { useRef, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { api } from '@/convex/_generated/api';
import { checkedDate, opportunitiesFor, skillOptions, type OpportunityMatch } from '@/lib/pave/opportunities';
import { nextStep, verifyPractice } from '@/lib/pave/practice';
import { loadGuestSkills, saveGuestSkills, type GuestSkills } from '@/lib/pave/storage';
import type { Answers } from '@/lib/pave/types';
import { actionLabel, OpportunityDetail } from './opportunity-detail';

export function OpportunityList({ guestAnswers, userId }: { guestAnswers?: Answers; userId?: string }) {
  const section = useRef<HTMLElement>(null);
  const [guest, setGuest] = useState(() => guestAnswers ? loadGuestSkills(userId) : null);
  const account = useQuery(api.studentProfiles.myPath, guest ? 'skip' : {});
  const remote = useQuery(api.studentProfiles.opportunities, guest ? 'skip' : {});
  const saveSkills = useMutation(api.studentProfiles.saveSkills);
  const practise = useMutation(api.studentProfiles.practise);
  const [editing, setEditing] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const profile = guest ?? account;
  const result = guest ? opportunitiesFor({ ...guest, answers: guestAnswers }) : remote;
  if (profile === undefined || !result) return <p role="status">Checking opportunities…</p>;
  if (!profile || result.error) return <p>Finish the assessment first.</p>;

  function persist(data: GuestSkills) {
    saveGuestSkills(data, userId);
    setGuest(data);
  }

  async function save(skills: string[]) {
    setPending(true);
    setError('');
    try {
      if (guest) persist({ ...guest, skills });
      else await saveSkills({ skills });
      setEditing(null);
      setSelected(null);
      requestAnimationFrame(() => section.current?.scrollIntoView({block:'start'}));
    } catch {
      setError('We couldn’t save your skills. Please try again.');
    } finally {
      setPending(false);
    }
  }

  const choices = editing ?? profile.skills;
  const showChoices = editing !== null || profile.skills.length === 0;
  return (
    <section ref={section} className="scroll-mt-20 text-pave-ink">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.2em] text-pave-clay">Opportunities in Rwanda</p>
        {!showChoices && (
          <button type="button" onClick={() => setEditing(profile.skills)}
            className="min-h-[44px] text-sm text-pave-soft underline underline-offset-4 pave-focus">
            Edit skills
          </button>
        )}
      </div>
      <h2 className="mt-2 font-display text-3xl leading-tight text-balance">
        {showChoices ? 'What can you already do?' : 'Where your skills fit'}
      </h2>
      {showChoices ? (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            {skillOptions.map(skill => {
              const checked = choices.includes(skill);
              return (
                <button key={skill} type="button" aria-pressed={checked} disabled={pending}
                  onClick={() => setEditing(checked ? choices.filter(s => s !== skill) : [...choices, skill])}
                  className={`inline-flex items-center min-h-[44px] gap-2 rounded-full border px-4 py-2 pave-focus ${checked
                    ? 'border-pave-clay bg-pave-clay-soft text-pave-clay' : 'border-pave-line bg-white'}`}>
                  {checked && <Check className="w-4 h-4" />} {skill}
                </button>
              );
            })}
          </div>
          {error && <p role="alert" className="mt-4 text-pave-clay">{error}</p>}
          <div className="mt-5 flex items-center gap-5">
            <button type="button" disabled={pending || (!profile.skills.length && !choices.length)}
              onClick={() => save(choices)}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[48px] bg-pave-ink text-white rounded-full disabled:opacity-40 hover:bg-pave-clay pave-focus">
              {choices.length ? 'Find opportunities' : 'Clear skills'} <ArrowRight className="w-4 h-4" />
            </button>
            {!!profile.skills.length && <button type="button" disabled={pending} onClick={() => setEditing(null)} className="min-h-[44px] pave-focus">Cancel</button>}
          </div>
        </>
      ) : (
        <div className="mt-5 space-y-3">
          {!result.matches?.length && <>
            <p>No programmes here match those skills yet.</p>
            {choices.includes('Nursing') && <a href="https://kfh.rw/educationtrainingdirectorate/" className="block py-3 text-pave-clay underline pave-focus">
              King Faisal Hospital placements · Checked 23 Dec 2026
            </a>}
            {choices.includes('Welding') && <a href="https://www.elearning.rtb.gov.rw/course/view.php?id=492" className="block py-3 text-pave-clay underline pave-focus">
              RTB welding module · Checked 23 Dec 2026
            </a>}
          </>}
          {result.matches?.map(match => (
            <OpportunityCard key={match.id} match={match} practice={profile.practice}
              open={selected === match.id} onToggle={() => setSelected(selected === match.id ? null : match.id)}
              onAnswer={async (skill, answer) => {
                if (!guest) return practise({id:match.id, skill, answer});
                const key = verifyPractice(match, skill, answer, guest.practice);
                if (!key) return false;
                persist({ ...guest, practice: [...guest.practice, key], responses: { ...guest.responses, [key]: answer } });
                return true;
              }} />
          ))}
        </div>
      )}
      {result.limited && <p className="mt-4 text-sm text-pave-soft">Only a few opportunities are listed here.</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 text-sm text-pave-clay">
        <a className="py-3 underline underline-offset-4 pave-focus" href="https://www.jobinrwanda.com/">Job in Rwanda</a>
        <a className="py-3 underline underline-offset-4 pave-focus" href="https://recruitment.mifotra.gov.rw/">MIFOTRA public jobs</a>
        <span className="text-pave-soft">Checked 23 Dec 2026</span>
      </div>
    </section>
  );
}

export function OpportunityCard({match, open, practice, onToggle, onAnswer}: {
  match: OpportunityMatch;
  open: boolean;
  practice: string[];
  onToggle: () => void;
  onAnswer: (skill: string, answer: string) => Promise<boolean>;
}) {
  const step = nextStep(match, practice);
  return (
    <article className="rounded-2xl border border-pave-line bg-white p-5 sm:p-6">
      <button type="button" className="block w-full text-left pave-focus" aria-expanded={open} onClick={onToggle}>
        <span className="flex items-center justify-between gap-2 text-sm text-pave-soft">
          {match.org} · {match.location}
          <ChevronDown className={`w-5 h-5 shrink-0 text-pave-clay transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
        <span className="mt-2 block font-display text-xl">{match.title}</span>
        <span className="mt-2 block text-sm text-pave-clay">
          {match.status}{match.deadline && ` · Apply by ${checkedDate(match.deadline)}`}
        </span>
        <span className="mt-4 block text-sm text-pave-soft">You already have</span>
        <span className="mt-1 block text-pave-forest">{match.matched.join(' · ')}</span>
        {!open && <span className="mt-4 inline-flex items-center gap-2 text-sm text-pave-clay">
          {"skill" in step ? `Practise ${step.skill}` : actionLabel(match)} <ArrowRight className="w-4 h-4" />
        </span>}
      </button>
      <a href={match.source} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center text-sm text-pave-soft underline underline-offset-4 pave-focus">
        Source · Checked {checkedDate(match.checked)}
      </a>
      {open && <OpportunityDetail match={match} practice={practice} onAnswer={onAnswer} />}
    </article>
  );
}
