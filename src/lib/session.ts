import { cache } from "react";
import { cookies } from "next/headers";
import { auth, currentUser } from "@clerk/nextjs/server";

/**
 * Clerk is the real authentication provider. When its keys are absent we fall
 * back to a local-only guest session so the app still runs while developing.
 */
export const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY,
);

export const guestLoginEnabled = !clerkEnabled && process.env.NODE_ENV !== "production";

export const GUEST_COOKIE = "wt_guest";

export type SessionUser = {
  id: string;
  name: string;
  email: string | null;
  imageUrl: string | null;
};

function guestHandle(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "friend"
  );
}

/** Stable identity for a local guest, matching the old guest IDs in the data. */
export function guestIdentity(name: string): SessionUser {
  const trimmed = name.trim().slice(0, 40);
  const handle = guestHandle(trimmed);

  return {
    id: `guest:${handle}`,
    name: trimmed,
    email: `${handle}@guest.local`,
    imageUrl: null,
  };
}

/**
 * The signed-in user, or null. Wrapped in React cache so the header and page
 * share one lookup per request.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (clerkEnabled) {
    const { userId } = await auth();

    if (!userId) {
      return null;
    }

    const user = await currentUser();
    const email =
      user?.primaryEmailAddress?.emailAddress ??
      user?.emailAddresses[0]?.emailAddress ??
      null;
    const name =
      user?.fullName?.trim() ||
      user?.username ||
      email?.split("@")[0] ||
      "friend";

    return {
      id: userId,
      name,
      email,
      imageUrl: user?.imageUrl ?? null,
    };
  }

  if (!guestLoginEnabled) {
    return null;
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(GUEST_COOKIE)?.value;

  if (!raw) {
    return null;
  }

  try {
    const name = decodeURIComponent(raw).trim().slice(0, 40);
    return name ? guestIdentity(name) : null;
  } catch {
    return null;
  }
});
