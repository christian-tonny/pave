"use client";

import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../convex/_generated/api";

// Only these pages need a saved account before they can render. The interview
// also works for guests, but signed-in students resume their private answers.
const accountPages = /^\/(?:auth-redirect|dashboard|admin|onboarding|mentors\/apply|assessment\/(?:questions|results)|interview)(?:\/|$)/;

export function UserSyncProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const current = useQuery(api.users.current, user && isAuthenticated ? {} : "skip");
  const storeUser = useMutation(api.users.store);
  const [failedFor, setFailedFor] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isLoaded || !user || isLoading || !isAuthenticated) return;
    let active = true;
    const role = user.publicMetadata?.role as "student" | "mentor" | "educator" | "company" | "partner" | undefined;
    storeUser({
      clerkId: user.id,
      email: user.primaryEmailAddress?.emailAddress ?? "",
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      avatar: user.imageUrl,
      phone: user.primaryPhoneNumber?.phoneNumber,
      ...(role && { role }),
    }).catch(() => {
      if (active) setFailedFor(user.id);
    });
    return () => { active = false; };
  }, [user, isLoaded, isAuthenticated, isLoading, storeUser, attempt]);

  if (!accountPages.test(pathname) || (isLoaded && !user) || current) return <>{children}</>;
  if (!user || isLoading || !isAuthenticated || failedFor !== user.id) {
    return <AccountWait unconfirmed={!!user && !isLoading && !isAuthenticated} />;
  }

  return (
    <main className="mx-auto max-w-lg p-6 text-pave-ink">
      <p role="alert">We couldn’t load your account.</p>
      <button type="button" className="min-h-[44px] underline pave-focus" onClick={() => {
        setFailedFor(undefined);
        setAttempt(value => value + 1);
      }}>Try again</button>
    </main>
  );
}

// A signed-out snapshot can briefly outlive the Clerk sign-in. Give a stalled
// connection a way to restart without treating a slow response as a rejection.
function AccountWait({ unconfirmed }: { unconfirmed: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!unconfirmed) return;
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, [unconfirmed]);

  return (
    <div className="my-16 text-center">
      <div role="status" aria-label="Loading account" className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-pave-line border-t-pave-clay" />
      {unconfirmed && slow && <button type="button" className="mt-3 min-h-[44px] underline pave-focus"
        onClick={() => window.location.reload()}>Try again</button>}
    </div>
  );
}
