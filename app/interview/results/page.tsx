'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ExternalLink, RotateCcw } from 'lucide-react';
import { useInterviewProfile } from '@/lib/hooks/useInterviewProfile';
import { useRouter } from 'next/navigation';
import { checkedDate } from '@/lib/pave/opportunities';
import { isComplete, labelFor } from '@/lib/pave/interview';
import { scoreInterview } from '@/lib/pave/match';
import { clearAnswers } from '@/lib/pave/storage';
import { OpportunityList } from '@/components/pave/opportunity-list';
import { SiteFooter } from '@/components/pave/site-footer';
import type { InterviewResult, PathMatch, Programme } from '@/lib/pave/types';

function money(amount: number): string {
  return amount.toLocaleString('en-US');
}

function tuitionLine(programme: Programme): string {
  if (programme.tuitionPerYear === null) return 'Ask about fees';
  if (programme.tuitionPerYear === 0) return 'Free';
  return `about ${money(programme.tuitionPerYear)} RWF a year`;
}

export default function ResultsPage() {
  const router = useRouter();
  const { path, local, userId, answers, failed } = useInterviewProfile();

  useEffect(() => {
    if (path?.resultId) router.replace(`/assessment/results?id=${path.resultId}`);
  }, [path, router]);

  const result: InterviewResult | null = useMemo(() => {
    if (!answers || !isComplete(answers)) return null;
    try {
      return scoreInterview(answers);
    } catch {
      return null;
    }
  }, [answers]);

  if (failed) return <p className="p-6" role="alert">We couldn’t save your interview. <a className="underline" href="/interview/results">Try again</a></p>;
  if (answers === null || path?.resultId) {
    return (
      <div className="min-h-screen bg-pave-paper flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-pave-line border-t-pave-clay rounded-full animate-spin" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-pave-paper">
        <div className="container mx-auto max-w-2xl px-4 py-24">
          <h1 className="font-display text-3xl text-pave-ink">Finish the assessment first</h1>
          {isComplete(answers) && <p role="alert">We couldn’t score your answers. Please try again.</p>}
          <Link
            href="/interview"
            className="mt-8 inline-flex items-center gap-2 px-6 py-3 min-h-[48px] bg-pave-ink text-white rounded-full hover:bg-pave-clay transition-colors"
          >
            {Object.keys(answers).length > 0 ? 'Finish the interview' : 'Start the interview'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const strengths = answers['asked-for'].map(id => labelFor('asked-for', id)).filter(Boolean);

  return (
    <div className="min-h-screen bg-pave-paper text-pave-ink">
      <div className="container mx-auto max-w-3xl px-4 py-6 sm:py-12">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] text-pave-clay">Your strengths</p>
          <p className="mt-2 text-lg text-pave-forest">{strengths.join(' · ')}</p>
          <h1 className="mt-6 font-display text-3xl sm:text-4xl">Paths to explore</h1>
        </header>
        <div className="mt-4 mb-8 space-y-3">
          {result.matches.map(match => <PathDetails key={match.path.id} active={match} />)}
        </div>
        <OpportunityList guestAnswers={local ? answers : undefined} userId={userId} />
        {!userId && <Link href="/sign-up" className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-pave-clay pave-focus">
          Create an account to keep my paths <ArrowRight className="w-4 h-4" />
        </Link>}

        <section className="mt-8 border-t border-pave-line pt-6">
          <h2 className="font-display text-2xl">Funding</h2>
          <div className="mt-2 text-pave-clay">
            <a className="block py-3 underline underline-offset-4 pave-focus" href="https://minuza.brd.rw/">BRD student loans and bursaries</a>
            <a className="block py-3 underline underline-offset-4 pave-focus" href="https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/where-to-apply/university-of-rwanda/">Mastercard Foundation at the University of Rwanda · Admissions closed</a>
          </div>
          <p className="mt-1 text-sm text-pave-soft">Checked 23 Dec 2026</p>
        </section>
        {/* Housekeeping */}
        <section className="mt-8 border-t border-pave-line pt-8 space-y-4 text-sm text-pave-soft">
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                if (local) clearAnswers(userId);
                router.push('/interview?retake=1');
              }}
              className="inline-flex items-center gap-2 text-pave-soft hover:text-pave-ink transition-colors pave-focus rounded-md"
            >
              <RotateCcw className="w-4 h-4" />
              Take the interview again
            </button>
            <Link href="/careers" className="text-pave-soft hover:text-pave-ink transition-colors">
              Browse every career in the library
            </Link>
          </div>
        </section>
      </div>

      <SiteFooter />
    </div>
  );
}

function PathDetails({ active }: { active: PathMatch }) {
  const { path } = active;
  return (
    <details name="path" className="group rounded-2xl border border-pave-line bg-white">
      <summary className="cursor-pointer list-none p-5 pave-focus [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2 font-display text-xl leading-tight">
          {path.title}
          <ChevronDown className="w-5 h-5 shrink-0 text-pave-clay transition-transform group-open:rotate-180" />
        </span>
        <span className="mt-2 block leading-relaxed"><span className="text-pave-clay">Today · </span>{path.today}</span>
      </summary>
      <div className="px-5 pb-5">
        <h3 className="border-t border-pave-line pt-4 font-display text-xl">This week</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 marker:text-pave-clay">
          {active.nextSteps.map(step => <li key={step}>{step}</li>)}
        </ol>
        <Link href="/mentors" className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-pave-clay pave-focus">
          Talk to a mentor <ArrowRight className="w-4 h-4" />
        </Link>
        {path.resources.map(item => (
          <a key={item.source} href={item.source} className="block py-2 text-pave-clay pave-focus">
            <span className="underline underline-offset-4">{item.label}</span>
            <span className="block text-sm text-pave-soft">Checked {checkedDate(item.checked)}</span>
          </a>
        ))}
        {path.entryPay && <div className="mt-5">
          <h3 className="font-display text-xl">Starting pay</h3>
          <p className="mt-2">{path.entryPay.description}</p>
          <a href={path.entryPay.source} className="inline-flex items-center min-h-[44px] text-sm underline text-pave-clay pave-focus">
            Source · Checked {checkedDate(path.entryPay.checked)}
          </a>
        </div>}
        <p className="mt-3 text-lg leading-relaxed">{active.path.tagline}</p>
        <p className="mt-3 text-pave-soft leading-relaxed">{active.path.dayToDay}</p>

        {active.reasons.length > 0 ? (
          <div className="mt-7">
            <h2 className="text-sm uppercase tracking-wider text-pave-soft">What drew you here</h2>
            <ul className="mt-3 space-y-2.5">
              {active.reasons.map((reason) => (
                <li key={reason} className="flex gap-3 leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-pave-clay"
                  />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {active.tensions.length > 0 ? (
          <div className="mt-7 rounded-xl bg-pave-paper border border-pave-line p-5">
            <h2 className="text-sm uppercase tracking-wider text-pave-soft">Worth knowing</h2>
            <ul className="mt-3 space-y-2.5">
              {active.tensions.map((tension) => (
                <li key={tension} className="text-pave-soft leading-relaxed">
                  {tension}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {active.route ? (
          <div className="mt-7 border-t border-pave-line pt-6">
            <h2 className="text-sm uppercase tracking-wider text-pave-soft">How you get on it</h2>
            <p className="mt-3 text-lg">{active.route.label}</p>
            <p className="text-sm text-pave-soft">{active.route.duration}</p>
            <p className="mt-2 text-pave-soft leading-relaxed">{active.route.reality}</p>
          </div>
        ) : null}
        {active.programmes.length > 0 && <SchoolsSection match={active} />}
      </div>
    </details>
  );
}

function SchoolsSection({ match }: { match: PathMatch }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl">Where you would study</h2>
      <p className="mt-2 text-pave-soft">
        Confirm fees and intake dates with the school.
      </p>

      <div className="mt-5 space-y-3">
        {match.programmes.map((programme) => (
          <a
            key={programme.id}
            href={programme.website}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl border border-pave-line bg-white p-5 hover:border-pave-soft/50 transition-colors pave-focus"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg leading-snug">{programme.name}</p>
                <p className="mt-1 text-pave-soft">{programme.institution}</p>
              </div>
              <ExternalLink className="w-4 h-4 mt-1.5 flex-shrink-0 text-pave-soft" />
            </div>
            <p className="mt-3 text-sm text-pave-soft">
              {programme.duration} · {programme.location} · {tuitionLine(programme)}
            </p>
            {programme.note ? (
              <p className="mt-2 text-sm text-pave-soft leading-relaxed">{programme.note}</p>
            ) : null}
          </a>
        ))}
      </div>
    </section>
  );
}
