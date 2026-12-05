"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";

export async function signInWithGoogle(): Promise<void> {
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function signInAsGuest(formData: FormData): Promise<void> {
  const name =
    typeof formData.get("name") === "string"
      ? String(formData.get("name")).trim().slice(0, 40)
      : "";

  if (!name) {
    redirect("/login?error=name");
  }

  await signIn("guest", { name, redirectTo: "/dashboard" });
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
