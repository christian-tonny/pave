"use client";

import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect, useState } from "react";

/**
 * Automatically syncs authenticated user from Clerk to Convex database
 */
export function UserSyncProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const current = useQuery(api.users.current, user && isAuthenticated ? {} : "skip");
  const [failedFor, setFailedFor] = useState<string>();
  const storeUser = useMutation(api.users.store);

  useEffect(() => {
    // Wait for Clerk to load and user to be available
    if (!isLoaded || !user || !isAuthenticated) return;

    // Store/update user in Convex
    const syncUser = async () => {
      try {
        // Get role from Clerk's public metadata (secure, set server-side or via role selection)
        const role = user.publicMetadata?.role as "student" | "mentor" | "educator" | "company" | "partner" | undefined;

        await storeUser({
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress ?? "",
          firstName: user.firstName ?? "",
          lastName: user.lastName ?? "",
          avatar: user.imageUrl,
          phone: user.primaryPhoneNumber?.phoneNumber,
          // Pass role from Clerk metadata if it exists
          ...(role && { role }),
        });
      } catch (error) {
        setFailedFor(user.id);
      }
    };

    syncUser();
  }, [user, isLoaded, isAuthenticated, storeUser]);

  if (user && !isLoading && (!isAuthenticated || (current === null && failedFor === user.id))) {
    return <main className="mx-auto max-w-lg p-6 text-pave-ink">
      <p role="alert">We couldn’t verify your account. Check your email and try signing in again.</p>
      <a className="inline-flex py-4 underline" href="/sign-in">Sign in</a>
    </main>;
  }

  return <>{children}</>;
}
