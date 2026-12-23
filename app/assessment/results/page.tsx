'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, ArrowRight, Bookmark, RotateCcw, ChevronDown } from 'lucide-react';
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Spinner } from '@/components/loading-skeleton';
import { useConvexAuth } from '@/lib/hooks/useConvexAuth';
import { useToast } from '@/lib/use-toast';
import { ToastContainer } from '@/components/toast-container';
import { OpportunityList } from '@/components/pave/opportunity-list';
import { SchoolRecommendations } from '@/components/SchoolRecommendations';

function AssessmentResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const resultId = searchParams.get('id');
  const { user, clerkUser, isLoading: authLoading } = useConvexAuth();
  const toast = useToast();
  const [showAllMatches, setShowAllMatches] = useState(false);

  // Fetch all results for current user (only if authenticated)
  const allResults = useQuery(api.assessments.getResults, user ? {} : "skip");
  const bookmarkedIds = useQuery(api.savedCareers.getIds, user ? {} : "skip");
  const toggleBookmark = useMutation(api.savedCareers.toggle);
  const trackEvent = useMutation(api.analytics.trackEvent);

  const currentResult = resultId ? allResults?.find(result => result._id === resultId) : allResults?.[0];

  // Get mentors for the selected result.
  const topCareerIds = currentResult
    ? currentResult.careerMatches.slice(0, 3).map(m => m.careerId).filter(Boolean) as any[]
    : [];

  const relevantMentors = useQuery(
    api.professionals.getByCareerIds,
    topCareerIds.length > 0 ? { careerIds: topCareerIds } : "skip"
  );

  // Get schools for top matched careers
  const topMatchSchools = useQuery(
    api.careers.getSchoolsForCareers,
    topCareerIds.length > 0 ? { careerIds: topCareerIds } : "skip"
  );

  // Handle bookmark toggle
  const handleBookmark = async (e: React.MouseEvent, careerId: string, careerTitle: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error('Please sign in to bookmark careers');
      return;
    }

    try {
      const result = await toggleBookmark({ careerId });
      if (result.action === 'added') {
        toast.success(`Added ${careerTitle} to bookmarks`);
      } else {
        toast.success(`Removed ${careerTitle} from bookmarks`);
      }
    } catch (error) {
      toast.error('Failed to update bookmark');
    }
  };

  const isLoading = authLoading || (clerkUser && !user) || (user && allResults === undefined);
  const currentResultId = currentResult?._id;

  useEffect(() => {
    if (!currentResultId) return;

    void trackEvent({
      eventName: "results_viewed",
      metadata: {
        resultId: currentResultId,
      },
    });
  }, [currentResultId, trackEvent]);

  // Prepare display matches from Convex result
  const displayMatches = currentResult
    ? currentResult.careerMatches.map(m => ({
        career: m.career,
        reasons: m.matchReasons,
      })).filter(m => m.career !== null)
    : [];

  const interests: Record<string, string> = {
    Realistic: 'Practical work', Investigative: 'Solving problems', Artistic: 'Creating things',
    Social: 'Helping people', Enterprising: 'Leading projects', Conventional: 'Organising details',
  };
  const strengths = currentResult?.scores?.topRIASEC?.map(name => interests[name]).filter(Boolean);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-xl font-bold">Loading results...</p>
          <p className="text-gray-600 font-medium">Finding your career matches</p>
        </div>
      </div>
    );
  }

  // Show empty state if no results
  if (!currentResult || displayMatches.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-black mb-4">{currentResult || resultId ? "This result is unavailable" : "Finish the assessment first"}</h2>
          <p className="text-gray-700 font-bold mb-6">
            {currentResult || resultId ? "Please check your saved results." : "Explore a few paths that might suit you."}
          </p>
          <Link href="/assessments">
            <button className="px-6 py-3 bg-primary text-white font-bold uppercase border-3 border-black shadow-brutal hover:shadow-brutal-lg transition-all">
              Assessments
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent border-3 border-black shadow-brutal mb-6">
            <Sparkles className="w-12 h-12 text-black" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-4 uppercase">
            Paths to explore
          </h1>
          <p className="text-2xl font-bold text-gray-700">
            {displayMatches.slice(0, 3).map(match => match.career?.title).join(" · ")}
          </p>
        </div>

        <div className="mx-auto max-w-3xl mb-10 rounded-2xl bg-pave-paper p-5">
          {!!strengths?.length && <p className="mb-4 text-pave-forest">Strengths to explore · {strengths.join(' · ')}</p>}
          <h2 className="font-display text-2xl">This week</h2>
          <p className="mt-2">Find one advert for {displayMatches[0].career?.title}. Pick one skill to try.</p>
          <Link href="/mentors" className="inline-flex min-h-[44px] items-center text-pave-clay mb-4 underline underline-offset-4">Talk to a mentor</Link>
          <OpportunityList guestAnswers={user?.hasPaths ? undefined : {}} userId={clerkUser?.id} />
        </div>

        {/* Results Grid */}
        <div className="space-y-6 mb-12">
          {displayMatches.slice(0, showAllMatches ? undefined : 10).map((match, index) => {
            const { career, reasons } = match;

            if (!career) return null;

            const rankColors = [
              'bg-accent', // 1st - yellow
              'bg-primary', // 2nd - orange
              'bg-secondary', // 3rd - blue
              'bg-gray-700', // 4th
              'bg-gray-600', // 5th
              'bg-gray-500', // 6th+
            ];

            const colorIndex = Math.min(index, rankColors.length - 1);

            return (
              <div
                key={career._id}
                className="bg-white border-3 border-black shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Rank Badge */}
                    <div className="flex-shrink-0">
                      <div
                        className={`w-16 h-16 ${rankColors[colorIndex]} border-3 border-black flex items-center justify-center`}
                      >
                        <span className={`text-3xl font-black ${index === 0 || index === 2 ? 'text-black' : 'text-white'}`}>
                          #{index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                        <div>
                          <h3 className="text-3xl font-black mb-2">{career.title}</h3>
                          <p className="text-lg font-bold text-gray-700 mb-3">
                            {career.shortDescription}
                          </p>
                          <div className="flex flex-wrap gap-2 mb-4">
                            <span className="px-3 py-1 bg-background text-xs font-black uppercase border-2 border-black">
                              {career.category}
                            </span>
                          </div>

                          {/* Match Reasons */}
                          {reasons && reasons.length > 0 && (
                            <div className="mb-4">
                              <p className="text-xs font-black uppercase text-gray-600 mb-2">Why this matches:</p>
                              <ul className="space-y-1">
                                {reasons.map((reason, idx) => (
                                  <li key={idx} className="text-sm text-gray-700 font-bold flex items-start gap-2">
                                    <span className="text-brutal-green">✓</span>
                                    {reason}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-3">
                        <Link href={`/careers/${career._id}`}>
                          <button className="px-6 py-3 bg-black text-white font-bold uppercase text-sm border-3 border-black shadow-brutal-sm hover:shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all flex items-center gap-2">
                            Learn More
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </Link>
                        <button
                          onClick={(e) => handleBookmark(e, career._id, career.title)}
                          className={`px-6 py-3 font-bold uppercase text-sm border-3 border-black shadow-brutal-sm hover:shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all flex items-center gap-2 ${
                            bookmarkedIds?.includes(career._id)
                              ? 'bg-brutal-yellow text-black'
                              : 'bg-white text-black'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${bookmarkedIds?.includes(career._id) ? 'fill-current' : ''}`} />
                          {bookmarkedIds?.includes(career._id) ? 'Saved' : 'Save Career'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Show More Button */}
          {!showAllMatches && displayMatches.length > 10 && (
            <div className="text-center">
              <button
                onClick={() => setShowAllMatches(true)}
                className="px-8 py-4 bg-accent text-black font-bold uppercase border-3 border-black shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all flex items-center gap-2 mx-auto"
              >
                Show All {displayMatches.length} Matches
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Relevant Mentors Section */}
        {relevantMentors && relevantMentors.length > 0 && (
          <div className="bg-white border-3 border-black shadow-brutal p-6 md:p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-black uppercase mb-2">Talk to Professionals</h2>
                <p className="text-gray-700 font-medium">
                  Connect with mentors who work in your top matched careers
                </p>
              </div>
              <Link href="/mentors">
                <button className="px-4 py-2 bg-white border-2 border-black shadow-brutal-sm hover:shadow-brutal transition-all font-bold text-sm hidden md:block">
                  View All →
                </button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {relevantMentors.slice(0, 3).map((mentor) => (
                <div
                  key={mentor._id}
                  className="border-2 border-black p-4 hover:shadow-brutal transition-all"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 border-2 border-black bg-brutal-yellow flex items-center justify-center flex-shrink-0">
                      {mentor.avatar ? (
                        <img
                          src={mentor.avatar}
                          alt={`${mentor.firstName} ${mentor.lastName}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-black text-lg">
                          {mentor.firstName?.charAt(0) || '?'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-base mb-1 truncate">
                        {mentor.firstName} {mentor.lastName}
                      </h3>
                      <p className="text-xs font-bold text-gray-600 truncate">
                        {mentor.jobTitle}
                      </p>
                      {mentor.company && (
                        <p className="text-xs font-medium text-gray-500 truncate">
                          at {mentor.company}
                        </p>
                      )}
                    </div>
                  </div>

                  {mentor.bio && (
                    <p className="text-xs text-gray-700 mb-3 line-clamp-2">
                      {mentor.bio}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-yellow-500" />
                      <span className="text-xs font-bold">{mentor.rating || 5.0}</span>
                    </div>
                    <span className="text-xs text-gray-600">
                      ({mentor.chatsCompleted || 0} chats)
                    </span>
                    {mentor.yearsExperience && (
                      <>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs font-medium text-gray-600">
                          {mentor.yearsExperience}+ yrs
                        </span>
                      </>
                    )}
                  </div>

                  <Link href={`/mentors/${mentor.userId}`}>
                    <button className="w-full px-4 py-2 bg-brutal-orange text-white font-bold uppercase text-xs border-2 border-black shadow-brutal-sm hover:shadow-brutal transition-all">
                      Book 60-min Session
                    </button>
                  </Link>
                </div>
              ))}
            </div>

            <Link href="/mentors" className="block md:hidden mt-4">
              <button className="w-full px-4 py-2 bg-white border-2 border-black shadow-brutal-sm hover:shadow-brutal transition-all font-bold text-sm">
                View All Mentors →
              </button>
            </Link>
          </div>
        )}

        {/* School Recommendations for Top Matches */}
        {topMatchSchools && topMatchSchools.length > 0 && (
          <div className="bg-white border-3 border-black shadow-brutal p-6 md:p-8 mb-8">
            <SchoolRecommendations
              schools={topMatchSchools}
              title="Recommended Schools for Your Top Matches"
              maxDisplay={6}
              showViewAll={false}
            />
            <p className="mt-4 text-sm text-gray-600 font-bold">
              Confirm fees and intake dates with the school.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link href="/assessment">
            <button className="w-full px-6 py-4 bg-white text-black font-bold uppercase border-3 border-black shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all flex items-center justify-center gap-2">
              <RotateCcw className="w-5 h-5" />
              Retake Assessment
            </button>
          </Link>
          <Link href="/careers">
            <button className="w-full px-6 py-4 bg-primary text-white font-bold uppercase border-3 border-black shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all flex items-center justify-center gap-2">
              Browse All Careers
              <ArrowRight className="w-5 h-5" />
            </button>
          </Link>
        </div>


        {/* Back Link */}
        <div className="text-center mt-8">
          <Link href="/dashboard/student" className="text-lg font-bold text-gray-600 hover:text-black">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toast.toasts} onClose={toast.removeToast} />
    </div>
  );
}

export default function AssessmentResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-xl font-bold">Loading results...</p>
        </div>
      </div>
    }>
      <AssessmentResultsContent />
    </Suspense>
  );
}
