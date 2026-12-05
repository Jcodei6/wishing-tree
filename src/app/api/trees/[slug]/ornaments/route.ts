import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { store } from "@/lib/store";
import {
  LightAlreadyTakenError,
  ORNAMENT_COLORS,
  type OrnamentColor,
} from "@/lib/store/types";

const MAX_ORNAMENTS_PER_TREE = 60;

function isOrnamentColor(value: unknown): value is OrnamentColor {
  return (
    typeof value === "string" &&
    (ORNAMENT_COLORS as readonly string[]).includes(value)
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const tree = await store.getTreeBySlug(slug);

    if (!tree) {
      return NextResponse.json(
        { error: "We couldn't find this tree." },
        { status: 404 },
      );
    }

    // The owner can read their tree, but not hang a wish on it.
    const user = await getSessionUser();
    if (user && user.id === tree.ownerId) {
      return NextResponse.json(
        {
          error:
            "This is your tree. Share its link so friends and family can hang their wishes.",
        },
        { status: 403 },
      );
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!body) {
      return NextResponse.json(
        { error: "That submission didn't look right. Please try again." },
        { status: 400 },
      );
    }

    // Honeypot: real people never see or fill this field.
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const senderName =
      typeof body.senderName === "string"
        ? body.senderName.trim().slice(0, 40)
        : "";
    const message =
      typeof body.message === "string"
        ? body.message.trim().slice(0, 500)
        : "";

    if (!senderName) {
      return NextResponse.json(
        { error: "Please add your name so they know who the wish is from." },
        { status: 400 },
      );
    }

    if (!message) {
      return NextResponse.json(
        { error: "Please write a wish before hanging the ornament." },
        { status: 400 },
      );
    }

    const existing = await store.getOrnaments(tree.id);
    if (existing.length >= MAX_ORNAMENTS_PER_TREE) {
      return NextResponse.json(
        { error: "This tree is full for now — it can't hold another wish." },
        { status: 400 },
      );
    }

    const color: OrnamentColor = isOrnamentColor(body.color)
      ? body.color
      : "red";

    if (
      color === "light" &&
      existing.some((ornament) => ornament.color === "light")
    ) {
      return NextResponse.json(
        {
          code: "light_taken",
          error: "The Christmas light has already been hung on this tree.",
        },
        { status: 409 },
      );
    }

    try {
      const ornament = await store.addOrnament({
        id: randomUUID(),
        treeId: tree.id,
        senderName,
        message,
        color,
        createdAt: new Date().toISOString(),
      });

      return NextResponse.json({ ok: true, ornament }, { status: 201 });
    } catch (error) {
      if (error instanceof LightAlreadyTakenError) {
        return NextResponse.json(
          { code: "light_taken", error: error.message },
          { status: 409 },
        );
      }
      throw error;
    }
  } catch (error) {
    console.error("Could not hang ornament:", error);
    return NextResponse.json(
      { error: "Something went wrong on our side. Please try again." },
      { status: 500 },
    );
  }
}
