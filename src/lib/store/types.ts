export const ORNAMENT_COLORS = [
  "red",
  "gold",
  "white",
  "green",
  "light",
] as const;

export type OrnamentColor = (typeof ORNAMENT_COLORS)[number];

/** Thrown when someone tries to hang a second Christmas light on a tree. */
export class LightAlreadyTakenError extends Error {
  constructor() {
    super("The Christmas light has already been hung on this tree.");
    this.name = "LightAlreadyTakenError";
  }
}

export interface Tree {
  id: string;
  slug: string;
  title: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string | null;
  revealAt: string;
  createdAt: string;
}

export interface Ornament {
  id: string;
  treeId: string;
  senderName: string;
  message: string;
  color: OrnamentColor;
  createdAt: string;
}

export interface CreateTreeInput {
  id: string;
  slug: string;
  title: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string | null;
  revealAt: string;
  createdAt: string;
}

export interface AddOrnamentInput {
  id: string;
  treeId: string;
  senderName: string;
  message: string;
  color: OrnamentColor;
  createdAt: string;
}

export interface TreeStore {
  createTree(input: CreateTreeInput): Promise<Tree>;
  getTreeBySlug(slug: string): Promise<Tree | null>;
  getTreesByOwner(ownerId: string): Promise<Tree[]>;
  addOrnament(input: AddOrnamentInput): Promise<Ornament>;
  getOrnaments(treeId: string): Promise<Ornament[]>;
}
