"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

export function ShareButton({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  const shortUrl = url.replace(/^https?:\/\//, "");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2200);
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="share">
      <button
        type="button"
        className="share__pill"
        onClick={copyLink}
        title="Copy tree link"
      >
        <span className="visually-hidden">Copy link: </span>
        <span className="share__url">{shortUrl}</span>
        <span className="share__action" aria-hidden="true">
          {status === "copied" ? <CheckIcon /> : <CopyIcon />}
        </span>
      </button>

      <span className="share__note" role="status" aria-live="polite">
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Couldn’t copy automatically — select the link:"
            : ""}
      </span>

      {status === "failed" ? (
        <span className="share__fallback">{url}</span>
      ) : null}
    </div>
  );
}
