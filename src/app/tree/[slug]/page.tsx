import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Countdown } from "@/components/Countdown";
import { SparkIcon } from "@/components/Icons";
import { ShareButton } from "@/components/ShareButton";
import { StoryShareButton } from "@/components/StoryShareButton";
import { TreeScene } from "@/components/TreeScene";
import { formatLongDate } from "@/lib/format";
import { isTreeRevealed } from "@/lib/seal";
import { getSessionUser } from "@/lib/session";
import { store } from "@/lib/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tree = await store.getTreeBySlug(slug);

  if (!tree) {
    return { title: "A Christmas tree" };
  }

  return {
    title: tree.title,
    description: `A Christmas tree planted by ${tree.ownerName}. Hang a sealed wish and open them together on Christmas morning.`,
  };
}

export default async function TreePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ planted?: string }>;
}) {
  const { slug } = await params;
  const tree = await store.getTreeBySlug(slug);

  if (!tree) {
    notFound();
  }

  const ornaments = await store.getOrnaments(tree.id);
  const user = await getSessionUser();
  const isOwner = Boolean(user && user.id === tree.ownerId);
  const revealed = isTreeRevealed(tree.revealAt);
  const revealLabel = formatLongDate(tree.revealAt);
  const lightTaken = ornaments.some(
    (ornament) => ornament.color === "light",
  );

  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") ??
    headerList.get("host") ??
    "localhost:3000";
  const protocol =
    headerList.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const shareUrl = `${protocol}://${host}/tree/${tree.slug}`;

  const { planted } = await searchParams;

  // Sealed wishes never reach the browser: only their colour and position do.
  const sceneOrnaments = revealed
    ? ornaments.map(({ id, color, senderName, message }) => ({
        id,
        color,
        senderName,
        message,
      }))
    : ornaments.map(({ id, color }) => ({
        id,
        color,
        senderName: "",
        message: "",
      }));

  return (
    <main className="page tree-page">
      {planted === "1" ? (
        <div className="notice" role="status">
          <SparkIcon className="notice__icon" />
          <p>
            <strong>Your tree is planted.</strong> Share its link below so
            friends can hang their wishes.
          </p>
        </div>
      ) : null}

      <header className="tree-head">
        <p className="eyebrow">A Christmas tree for</p>
        <h1 className="tree-title">{tree.title}</h1>
        <p className="tree-meta">
          <span>Planted by {tree.ownerName}</span>
          <span className="tree-meta__dot" aria-hidden="true">
            ·
          </span>
          <Countdown revealAt={tree.revealAt} revealed={revealed} />
          <span className="tree-meta__dot" aria-hidden="true">
            ·
          </span>
          <span>
            {ornaments.length} {ornaments.length === 1 ? "wish" : "wishes"}
          </span>
        </p>
      </header>

      <TreeScene
        slug={tree.slug}
        ornaments={sceneOrnaments}
        revealed={revealed}
        revealLabel={revealLabel}
        lightTaken={lightTaken}
        isOwner={isOwner}
      />

      <div className="tree-share">
        <ShareButton url={shareUrl} />
        <StoryShareButton
          url={shareUrl}
          title={tree.title}
          slug={tree.slug}
        />
      </div>
    </main>
  );
}
