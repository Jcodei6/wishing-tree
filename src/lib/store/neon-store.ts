import { neon } from "@neondatabase/serverless";
import { LightAlreadyTakenError } from "./types";
import type {
  AddOrnamentInput,
  CreateTreeInput,
  Ornament,
  OrnamentColor,
  Tree,
  TreeStore,
} from "./types";

/**
 * Neon Postgres backend using the HTTP serverless driver.
 *
 * Only ever called server-side with the project's connection string.
 * Run db/schema.sql once in the Neon SQL Editor to create the tables.
 */

/** DATABASE_URL is preferred; the Vercel Neon integration also sets POSTGRES_URL. */
const connectionString =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.NEON_DATABASE_URL ??
  "";

export const isNeonStoreConfigured = Boolean(connectionString);

const sql = connectionString ? neon(connectionString) : null;

function database() {
  if (!sql) {
    throw new Error("DATABASE_URL is not set.");
  }
  return sql;
}

interface TreeRow {
  id: string;
  slug: string;
  title: string;
  owner_id: string;
  owner_name: string;
  owner_email: string | null;
  reveal_at: string | Date;
  created_at: string | Date;
}

interface OrnamentRow {
  id: string;
  tree_id: string;
  sender_name: string;
  message: string;
  color: OrnamentColor;
  created_at: string | Date;
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toTree(row: TreeRow): Tree {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    revealAt: toIso(row.reveal_at),
    createdAt: toIso(row.created_at),
  };
}

function toOrnament(row: OrnamentRow): Ornament {
  return {
    id: row.id,
    treeId: row.tree_id,
    senderName: row.sender_name,
    message: row.message,
    color: row.color,
    createdAt: toIso(row.created_at),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

export const neonStore: TreeStore = {
  async createTree(input: CreateTreeInput): Promise<Tree> {
    const rows = (await database()`
      insert into public.trees (
        id, slug, title, owner_id, owner_name, owner_email, reveal_at, created_at
      )
      values (
        ${input.id},
        ${input.slug},
        ${input.title},
        ${input.ownerId},
        ${input.ownerName},
        ${input.ownerEmail},
        ${input.revealAt},
        ${input.createdAt}
      )
      returning *
    `) as TreeRow[];

    if (!rows[0]) {
      throw new Error("Neon did not return the created tree.");
    }

    return toTree(rows[0]);
  },

  async getTreeBySlug(slug: string): Promise<Tree | null> {
    const rows = (await database()`
      select *
      from public.trees
      where slug = ${slug}
      limit 1
    `) as TreeRow[];

    return rows[0] ? toTree(rows[0]) : null;
  },

  async getTreesByOwner(ownerId: string): Promise<Tree[]> {
    const rows = (await database()`
      select *
      from public.trees
      where owner_id = ${ownerId}
      order by created_at desc
    `) as TreeRow[];

    return rows.map(toTree);
  },

  async addOrnament(input: AddOrnamentInput): Promise<Ornament> {
    try {
      const rows = (await database()`
        insert into public.ornaments (
          id, tree_id, sender_name, message, color, created_at
        )
        values (
          ${input.id},
          ${input.treeId},
          ${input.senderName},
          ${input.message},
          ${input.color},
          ${input.createdAt}
        )
        returning *
      `) as OrnamentRow[];

      if (!rows[0]) {
        throw new Error("Neon did not return the created ornament.");
      }

      return toOrnament(rows[0]);
    } catch (error) {
      // The partial unique index keeps one Christmas light per tree.
      if (
        input.color === "light" &&
        isUniqueViolation(error)
      ) {
        throw new LightAlreadyTakenError();
      }
      throw error;
    }
  },

  async getOrnaments(treeId: string): Promise<Ornament[]> {
    const rows = (await database()`
      select *
      from public.ornaments
      where tree_id = ${treeId}
      order by created_at asc
    `) as OrnamentRow[];

    return rows.map(toOrnament);
  },
};
