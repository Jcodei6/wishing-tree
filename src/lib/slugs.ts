import { randomInt } from "node:crypto";

/** Ambiguous characters (0/o, 1/l/i) are left out to keep links readable. */
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

export function makeSlug(length = 8): string {
  let slug = "";
  for (let index = 0; index < length; index += 1) {
    slug += ALPHABET[randomInt(ALPHABET.length)];
  }
  return slug;
}
