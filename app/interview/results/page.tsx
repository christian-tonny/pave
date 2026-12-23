'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { useInterviewProfile } from '@/lib/hooks/useInterviewProfile';
import { useRouter } from 'next/navigation';
import { isComplete } from '@/lib/pave/interview';
import { scoreInterview } from '@/lib/pave/match';
import { clearAnswers } from '@/lib/pave/storage';
import { OpportunityList } from '@/components/pave/opportunity-list';
import { SiteFooter } from '@/components/pave/site-footer';
import type { InterviewResult, PathMatch, Programme } from '@/lib/pave/types';

function money(amount: number): string {
  return amount.toLocaleString('en-US');
}

function tuitionLine(programme: Programme): string {
  if (programme.tuitionPerYear === null) return 'Fees vary — ask the institution';
  if (programme.tuitionPerYear === 0) return 'Free';
  return `about ${money(programme.tuitionPerYear)} RWF a year`;
}

export default function ResultsPage() {
  const router = useRouter();
  const { path, local, userId, answers, failed } = useInterviewProfile();
  const [activeIndex, setActiveIndex] = useState(0);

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

  const active = result.matches[Math.min(activeIndex, result.matches.length - 1)];

  const schoolsBlock = active.programmes.length > 0 ? <SchoolsSection match={active} /> : null;

  return (
    <div className="min-h-screen bg-pave-paper text-pave-ink">
      <div className="container mx-auto max-w-3xl px-4 py-6 sm:py-12">
        <OpportunityList guestAnswers={local ? answers : undefined} userId={userId} />
        {!userId && <Link href="/sign-up" className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-pave-clay pave-focus">
          Create an account to keep my paths <ArrowRight className="w-4 h-4" />
        </Link>}

        <header className="mt-10 border-t border-pave-line pt-8">
          <h1 className="font-display text-2xl sm:text-3xl">Paths to explore</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {result.matches.map(({path}, index) => (
              <button type="button" key={path.id} aria-pressed={activeIndex === index}
                onClick={() => setActiveIndex(index)}
                className={`min-h-[44px] text-left px-4 py-2 text-sm rounded-xl border pave-focus ${index === activeIndex
                  ? 'border-pave-clay bg-pave-clay-soft text-pave-clay' : 'border-pave-line bg-white'}`}>
                {path.title}
              </button>
            ))}
          </div>
        </header>

        <section className="mt-5 rounded-2xl border border-pave-line bg-white p-5 sm:p-8">
          <h2 className="font-display text-xl">{active.path.title}</h2>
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
        </section>

        {schoolsBlock}

        {/* Housekeeping */}
        <section className="mt-14 border-t border-pave-line pt-8 space-y-4 text-sm text-pave-soft">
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

function SchoolsSection({ match }: { match: PathMatch }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl">Where you would study</h2>
      <p className="mt-2 text-pave-soft">
        Programmes that lead to this work, closest to what you said you can commit to.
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
