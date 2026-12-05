import { promises as fs } from "node:fs";
import path from "node:path";
import { LightAlreadyTakenError } from "./types";
import type {
  AddOrnamentInput,
  CreateTreeInput,
  Ornament,
  Tree,
  TreeStore,
} from "./types";

/**
 * A zero-setup file database for local development.
 *
 * It is intentionally small and single-process only. For production (Vercel),
 * configure Neon — see db/schema.sql and the README.
 */

const dataFile = path.join(process.cwd(), "data", "wishing-tree.json");

interface Database {
  trees: Tree[];
  ornaments: Ornament[];
}

let queue: Promise<unknown> = Promise.resolve();

/** Serialize reads/writes so two requests cannot clobber the same file. */
function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readDatabase(): Promise<Database> {
  try {
    const raw = await fs.readFile(dataFile, "utf8");
    const parsed = JSON.parse(raw) as Partial<Database>;
    return {
      trees: Array.isArray(parsed.trees) ? parsed.trees : [],
      ornaments: Array.isArray(parsed.ornaments) ? parsed.ornaments : [],
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { trees: [], ornaments: [] };
    }
    throw error;
  }
}

async function writeDatabase(db: Database): Promise<void> {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  const temporary = `${dataFile}.${process.pid}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(temporary, dataFile);
}

export const fileStore: TreeStore = {
  async createTree(input: CreateTreeInput): Promise<Tree> {
    return serial(async () => {
      const db = await readDatabase();
      const tree: Tree = { ...input };
      db.trees.push(tree);
      await writeDatabase(db);
      return tree;
    });
  },

  async getTreeBySlug(slug: string): Promise<Tree | null> {
    const db = await readDatabase();
    return db.trees.find((tree) => tree.slug === slug) ?? null;
  },

  async getTreesByOwner(ownerId: string): Promise<Tree[]> {
    const db = await readDatabase();
    return db.trees
      .filter((tree) => tree.ownerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addOrnament(input: AddOrnamentInput): Promise<Ornament> {
    return serial(async () => {
      const db = await readDatabase();

      if (
        input.color === "light" &&
        db.ornaments.some(
          (ornament) =>
            ornament.treeId === input.treeId && ornament.color === "light",
        )
      ) {
        throw new LightAlreadyTakenError();
      }

      const ornament: Ornament = { ...input };
      db.ornaments.push(ornament);
      await writeDatabase(db);
      return ornament;
    });
  },

  async getOrnaments(treeId: string): Promise<Ornament[]> {
    const db = await readDatabase();
    return db.ornaments
      .filter((ornament) => ornament.treeId === treeId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },
};
