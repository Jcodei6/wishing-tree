/**
 * Deterministic ornament placement for the tree illustration.
 *
 * The artwork is a 360 x 360 square. Ornaments are laid out on horizontal rows
 * that follow the painted branches, then scattered with a seeded shuffle so the
 * tree looks organic but identical on every render and refresh.
 */

export interface PlacedOrnament {
  id: string;
  x: number;
  y: number;
}

interface Row {
  y: number;
  halfWidth: number;
}

/** Row centres and half-widths measured against the 360 px artwork. */
const ROWS: Row[] = [
  { y: 58, halfWidth: 24 },
  { y: 84, halfWidth: 36 },
  { y: 111, halfWidth: 49 },
  { y: 139, halfWidth: 62 },
  { y: 167, halfWidth: 75 },
  { y: 195, halfWidth: 87 },
  { y: 223, halfWidth: 98 },
  { y: 251, halfWidth: 107 },
  { y: 277, halfWidth: 112 },
];

const MIN_SPACING = 29;
const EDGE_MARGIN = 17;

interface Slot extends Row {
  x: number;
}

function buildSlots(): Slot[] {
  const slots: Slot[] = [];

  for (const row of ROWS) {
    const usable = Math.max(0, row.halfWidth * 2 - EDGE_MARGIN * 2);
    const count = Math.max(1, Math.floor(usable / MIN_SPACING) + 1);

    for (let index = 0; index < count; index += 1) {
      const x =
        count === 1
          ? 180
          : 180 - usable / 2 + (usable / (count - 1)) * index;
      slots.push({ ...row, x });
    }
  }

  return slots;
}

const SLOTS = buildSlots();

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable scattered order so ornaments fill the tree evenly. */
const SLOT_ORDER = (() => {
  const order = SLOTS.map((_, index) => index);
  const random = mulberry32(20261225);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
})();

export function placeOrnaments(ids: string[]): PlacedOrnament[] {
  return ids.map((id, index) => {
    const slot = SLOTS[SLOT_ORDER[index % SLOT_ORDER.length]];
    const layer = Math.floor(index / SLOT_ORDER.length);
    const random = mulberry32(hashString(id));

    let x = slot.x + (random() - 0.5) * 10;
    let y = slot.y + (random() - 0.5) * 8;

    if (layer > 0) {
      const angle = index * 2.399963;
      const radius = 9 + layer * 6;
      x += Math.cos(angle) * radius;
      y += Math.sin(angle) * radius;
    }

    x = Math.min(
      180 + slot.halfWidth - EDGE_MARGIN,
      Math.max(180 - slot.halfWidth + EDGE_MARGIN, x),
    );
    y = Math.min(slot.y + 7, Math.max(slot.y - 7, y));

    return { id, x, y };
  });
}
