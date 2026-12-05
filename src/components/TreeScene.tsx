"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { placeOrnaments } from "@/lib/ornament-layout";
import type { Ornament } from "@/lib/store/types";
import { LockIcon, SparkIcon } from "./Icons";
import { WishDialog } from "./WishDialog";

type SceneOrnament = Pick<
  Ornament,
  "id" | "color" | "senderName" | "message"
>;

export function TreeScene({
  slug,
  ornaments,
  revealed,
  revealLabel,
  lightTaken,
  isOwner,
}: {
  slug: string;
  ornaments: SceneOrnament[];
  revealed: boolean;
  revealLabel: string;
  lightTaken: boolean;
  isOwner: boolean;
}) {
  const [dialogMode, setDialogMode] = useState<"closed" | "add" | "read">(
    "closed",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const positions = useMemo(() => {
    const placed = placeOrnaments(ornaments.map((ornament) => ornament.id));
    return new Map(placed.map((position) => [position.id, position]));
  }, [ornaments]);

  const selected = revealed
    ? (ornaments.find((ornament) => ornament.id === selectedId) ?? null)
    : null;

  return (
    <div className="tree-scene">
      <div className="tree-canvas">
        <button
          type="button"
          className="tree-trigger"
          onClick={() => setDialogMode("add")}
          aria-label={
            isOwner ? "View your tree" : "Hang a wish on this tree"
          }
          aria-haspopup="dialog"
        >
          <Image
            src="/christmas-tree.png"
            alt=""
            width={360}
            height={360}
            priority
            className="tree-image"
          />
        </button>

        {ornaments.map((ornament) => {
          const position = positions.get(ornament.id);
          if (!position) {
            return null;
          }

          const style = {
            left: `${(position.x / 360) * 100}%`,
            top: `${(position.y / 360) * 100}%`,
          };

          if (!revealed) {
            return (
              <span
                key={ornament.id}
                className="ornament ornament--sealed"
                data-color={ornament.color}
                style={style}
                aria-hidden="true"
              />
            );
          }

          return (
            <button
              key={ornament.id}
              type="button"
              className="ornament"
              data-color={ornament.color}
              style={style}
              aria-label={`Read the wish from ${ornament.senderName}`}
              aria-haspopup="dialog"
              onClick={() => {
                setSelectedId(ornament.id);
                setDialogMode("read");
              }}
            />
          );
        })}
      </div>

      <p className="tree-hint">
        <SparkIcon className="tree-hint__icon" />
        {isOwner
          ? revealed
            ? "This is your tree. Tap an ornament to read a wish."
            : "This is your tree. Share its link so friends can hang their wishes."
          : revealed
            ? "Tap an ornament to read a wish, or the tree to add your own."
            : "Tap the tree to hang your wish."}
      </p>

      {!revealed ? (
        <div className="wish-panel" aria-live="polite">
          <div className="sealed-note">
            <LockIcon className="sealed-note__icon" />
            <div>
              <p className="wish-panel__title">Sealed until Christmas</p>
              <p className="wish-panel__text">
                {ornaments.length === 0
                  ? "No wishes yet — be the first to hang one."
                  : `${ornaments.length} ${
                      ornaments.length === 1 ? "wish is" : "wishes are"
                    } waiting behind these ornaments. They open on ${revealLabel}.`}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <WishDialog
        open={dialogMode !== "closed"}
        onClose={() => setDialogMode("closed")}
        slug={slug}
        revealed={revealed}
        lightTaken={lightTaken}
        isOwner={isOwner}
        wish={dialogMode === "read" ? selected : null}
      />
    </div>
  );
}
