/**
 * Every tree opens on Christmas morning (UTC) of the year it was planted.
 * A tree planted after Christmas waits for the next one.
 */
export function nextRevealDate(now = new Date()): Date {
  const year = now.getUTCFullYear();
  const thisYear = new Date(Date.UTC(year, 11, 25, 0, 0, 0, 0));

  if (now.getTime() < thisYear.getTime()) {
    return thisYear;
  }

  return new Date(Date.UTC(year + 1, 11, 25, 0, 0, 0, 0));
}

/**
 * Wishes stay sealed until the tree's reveal date.
 * FORCE_UNSEAL=1 is a development-only switch for previewing the open state.
 */
export function isTreeRevealed(
  revealAt: string,
  now = new Date(),
): boolean {
  if (process.env.FORCE_UNSEAL === "1") {
    return true;
  }

  const revealTime = Date.parse(revealAt);
  if (Number.isNaN(revealTime)) {
    return true;
  }

  return now.getTime() >= revealTime;
}
