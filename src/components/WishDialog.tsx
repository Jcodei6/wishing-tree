"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import {
  ORNAMENT_COLORS,
  type OrnamentColor,
} from "@/lib/store/types";
import { CheckIcon, CloseIcon, TreeGlyph } from "./Icons";

const COLOR_LABELS: Record<OrnamentColor, string> = {
  red: "Cranberry",
  gold: "Gold",
  white: "Ivory",
  green: "Pine",
  light: "Christmas light",
};

export interface DialogWish {
  id: string;
  color: OrnamentColor;
  senderName: string;
  message: string;
}

export function WishDialog({
  open,
  onClose,
  slug,
  revealed,
  lightTaken,
  isOwner,
  wish,
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  revealed: boolean;
  lightTaken: boolean;
  isOwner: boolean;
  wish: DialogWish | null;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [color, setColor] = useState<OrnamentColor>("red");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || wish || isOwner) {
      return;
    }

    const timer = window.setTimeout(() => {
      dialogRef.current
        ?.querySelector<HTMLInputElement>('input[name="senderName"]')
        ?.focus();
    }, 80);

    return () => window.clearTimeout(timer);
  }, [open, wish, isOwner]);

  function resetForm() {
    setName("");
    setMessage("");
    setColor("red");
    setWebsite("");
    setStatus("idle");
    setSentTo("");
    setError(null);
  }

  function handleNativeClose() {
    resetForm();
    onClose();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "sending") {
      return;
    }

    setStatus("sending");
    setError(null);

    const submittedColor: OrnamentColor =
      color === "light" && lightTaken ? "red" : color;

    try {
      const response = await fetch(
        `/api/trees/${encodeURIComponent(slug)}/ornaments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            senderName: name,
            message,
            color: submittedColor,
            website,
          }),
        },
      );

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        code?: string;
      } | null;

      if (!response.ok) {
        if (data?.code === "light_taken") {
          setColor("red");
          router.refresh();
        }
        setError(
          data?.error ?? "Couldn’t hang your wish just now. Please try again.",
        );
        setStatus("idle");
        return;
      }

      setSentTo(name.trim());
      setMessage("");
      setStatus("sent");
      router.refresh();
    } catch {
      setError("We couldn’t reach the tree. Check your connection and try again.");
      setStatus("idle");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="wish-dialog"
      aria-label={wish ? `A wish from ${wish.senderName}` : "Hang a wish"}
      onClose={handleNativeClose}
      onClick={handleBackdropClick}
    >
      <div className="wish-dialog__card">
        <button
          type="button"
          className="wish-dialog__close"
          onClick={onClose}
          aria-label="Close"
        >
          <CloseIcon />
        </button>

        {wish ? (
          <div className="wish-read">
            <p className="eyebrow">A wish for you</p>
            <blockquote className="wish-read__quote">
              “{wish.message}”
            </blockquote>
            <p className="wish-read__from">
              <span
                className="wish-quote__dot"
                data-color={wish.color}
                aria-hidden="true"
              />
              {wish.senderName}
            </p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        ) : status === "sent" ? (
          <div className="wish-sent">
            <span className="wish-sent__icon" aria-hidden="true">
              <CheckIcon />
            </span>
            <h2>
              {revealed ? "Your wish is on the tree" : "Your wish is sealed"}
            </h2>
            <p>
              {revealed
                ? `Thank you, ${sentTo}. It looks lovely among the branches.`
                : `Thank you, ${sentTo}. It will stay safely hidden until Christmas morning.`}
            </p>
            <div className="wish-sent__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onClose}
              >
                Done
              </button>
              <Link className="btn btn-ghost" href="/login">
                Plant your own tree
              </Link>
            </div>
          </div>
        ) : isOwner ? (
          <div className="wish-sent">
            <span className="wish-sent__icon" aria-hidden="true">
              <TreeGlyph />
            </span>
            <h2>This is your tree</h2>
            <p>
              Share its link with the people you love so they can hang their
              wishes. You can’t hang a wish on your own tree — but you can plant
              another one.
            </p>
            <div className="wish-sent__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onClose}
              >
                Close
              </button>
              <Link className="btn btn-ghost" href="/dashboard">
                Your grove
              </Link>
            </div>
          </div>
        ) : (
          <form className="wish-form" onSubmit={handleSubmit}>
            <p className="eyebrow">Hang a wish</p>
            <h2 className="wish-dialog__title">Leave something warm.</h2>
            <p className="wish-dialog__sub">
              {revealed
                ? "The tree is open — your note will be visible right away."
                : "A nickname and a few kind words. They stay sealed until Christmas morning."}
            </p>

            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="field">
              <label htmlFor="wish-name">Your nickname</label>
              <input
                id="wish-name"
                name="senderName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={40}
                autoComplete="name"
                placeholder="How should we sign it?"
              />
            </div>

            <div className="field">
              <label htmlFor="wish-message">Your wish</label>
              <textarea
                id="wish-message"
                name="message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                maxLength={500}
                placeholder="A warm line, a memory, a hope for the year ahead…"
              />
            </div>

            <fieldset
              className="swatches"
              aria-describedby="ornament-hint"
            >
              <legend>Choose an ornament</legend>
              <div className="swatches__row">
                {ORNAMENT_COLORS.map((value) => {
                  const taken = value === "light" && lightTaken;

                  return (
                    <label
                      key={value}
                      className={`swatch${taken ? " swatch--taken" : ""}`}
                      data-color={value}
                      title={
                        taken
                          ? "The Christmas light is already on this tree"
                          : undefined
                      }
                    >
                      <input
                        type="radio"
                        name="color"
                        value={value}
                        checked={color === value}
                        disabled={taken}
                        onChange={() => setColor(value)}
                        aria-describedby="ornament-hint"
                      />
                      <span className="swatch__dot" aria-hidden="true" />
                      <span className="swatch__label">
                        {COLOR_LABELS[value]}
                        {taken ? (
                          <span className="visually-hidden"> — taken</span>
                        ) : null}
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="swatches__hint" id="ornament-hint">
                {lightTaken
                  ? "The Christmas light is already glowing on this tree."
                  : "One Christmas light per tree — choose it before someone else does."}
              </p>
            </fieldset>

            <div className="hp-field" aria-hidden="true">
              <label htmlFor="wish-website">Leave this field empty</label>
              <input
                id="wish-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Hanging your wish…" : "Hang my wish"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
