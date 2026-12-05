import { fileStore } from "./file-store";
import { isNeonStoreConfigured, neonStore } from "./neon-store";
import type { TreeStore } from "./types";

/**
 * Neon Postgres in production when configured, otherwise a local JSON file.
 * Both implement the same TreeStore interface.
 */
export const store: TreeStore = isNeonStoreConfigured
  ? neonStore
  : fileStore;

export * from "./types";
