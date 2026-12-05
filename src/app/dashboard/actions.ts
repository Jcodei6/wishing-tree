"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { firstName } from "@/lib/format";
import { nextRevealDate } from "@/lib/seal";
import { makeSlug } from "@/lib/slugs";
import { store } from "@/lib/store";

export async function createTreeAction(formData: FormData): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const ownerName = session.user.name ?? "A friend";
  const rawTitle =
    typeof formData.get("title") === "string"
      ? String(formData.get("title")).trim()
      : "";
  const title = (rawTitle || `${firstName(ownerName)}'s Christmas Tree`).slice(
    0,
    60,
  );

  let slug = "";
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = makeSlug();
    const existing = await store.getTreeBySlug(candidate);
    if (!existing) {
      slug = candidate;
      break;
    }
  }

  if (!slug) {
    throw new Error("Could not create a tree link. Please try again.");
  }

  const tree = await store.createTree({
    id: randomUUID(),
    slug,
    title,
    ownerId: session.user.id,
    ownerName,
    ownerEmail: session.user.email ?? null,
    revealAt: nextRevealDate().toISOString(),
    createdAt: new Date().toISOString(),
  });

  redirect(`/tree/${tree.slug}?planted=1`);
}
