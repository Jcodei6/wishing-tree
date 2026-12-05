"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  GUEST_COOKIE,
  guestIdentity,
  guestLoginEnabled,
} from "./session";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
  secure: process.env.NODE_ENV === "production",
};

export async function signInAsGuest(formData: FormData): Promise<void> {
  if (!guestLoginEnabled) {
    redirect("/login");
  }

  const name =
    typeof formData.get("name") === "string"
      ? String(formData.get("name")).trim().slice(0, 40)
      : "";

  if (!name) {
    redirect("/login?error=name");
  }

  const identity = guestIdentity(name);
  const cookieStore = await cookies();

  cookieStore.set(
    GUEST_COOKIE,
    encodeURIComponent(identity.name),
    COOKIE_OPTIONS,
  );

  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(GUEST_COOKIE);
  redirect("/");
}
