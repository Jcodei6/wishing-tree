"use client";

import { useEffect, useState } from "react";
import { SparkIcon } from "./Icons";

function describeTimeLeft(milliseconds: number): string {
  const days = Math.ceil(milliseconds / 86_400_000);
  if (days >= 2) {
    return `Opens in ${days} days`;
  }

  const hours = Math.ceil(milliseconds / 3_600_000);
  if (hours >= 2) {
    return `Opens in ${hours} hours`;
  }

  if (hours === 1) {
    return "Opens in an hour";
  }

  const minutes = Math.max(1, Math.ceil(milliseconds / 60_000));
  return `Opens in ${minutes} min`;
}

function labelFor(
  revealAt: string,
  revealed: boolean,
  now: number,
): string {
  if (revealed) {
    return "The tree is open";
  }

  const revealTime = Date.parse(revealAt);
  if (Number.isNaN(revealTime)) {
    return "Sealed until Christmas";
  }

  const remaining = revealTime - now;
  return remaining <= 0 ? "Opening now" : describeTimeLeft(remaining);
}

export function Countdown({
  revealAt,
  revealed,
}: {
  revealAt: string;
  revealed: boolean;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className={`countdown${revealed ? " countdown--open" : ""}`}>
      <SparkIcon className="countdown__spark" />
      <span suppressHydrationWarning>{labelFor(revealAt, revealed, now)}</span>
    </span>
  );
}
