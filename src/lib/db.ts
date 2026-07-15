import fs from "fs";
import path from "path";
import type { Advance, Employee, PersonDocument, User } from "./types";
import {
  seedAdvances,
  seedDocuments,
  seedEmployees,
  seedUsers,
} from "./seed";

// ---------------------------------------------------------------------------
// Lightweight JSON-file data store.
//
// For a demo we deliberately avoid a database engine so the system runs on a
// MacBook with nothing more than `npm install`. Each collection lives in its
// own JSON file under /data and is seeded on first access. Swapping this module
// for Prisma/Postgres later only requires re-implementing these functions.
// ---------------------------------------------------------------------------

const DATA_DIR = path.join(process.cwd(), "data");

type Collections = {
  users: User[];
  employees: Employee[];
  advances: Advance[];
  documents: PersonDocument[];
};

const seeds: Collections = {
  users: seedUsers,
  employees: seedEmployees,
  advances: seedAdvances,
  documents: seedDocuments,
};

function filePath(name: keyof Collections): string {
  return path.join(DATA_DIR, `${name}.json`);
}

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function read<K extends keyof Collections>(name: K): Collections[K] {
  ensureDir();
  const file = filePath(name);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(seeds[name], null, 2), "utf-8");
    return seeds[name];
  }
  const raw = fs.readFileSync(file, "utf-8");
  return JSON.parse(raw) as Collections[K];
}

export function write<K extends keyof Collections>(
  name: K,
  rows: Collections[K],
): void {
  ensureDir();
  fs.writeFileSync(filePath(name), JSON.stringify(rows, null, 2), "utf-8");
}

// Simple unique id generator (demo-grade).
export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(
    Math.random() * 1e6,
  ).toString(36)}`;
}

// --- Convenience helpers ---------------------------------------------------

export const db = {
  // Users
  listUsers: () => read("users"),
  findUser: (id: string) => read("users").find((u) => u.id === id) ?? null,
  findUserByUsername: (username: string) =>
    read("users").find((u) => u.username === username) ?? null,
  saveUsers: (rows: User[]) => write("users", rows),

  // Employees
  listEmployees: () => read("employees"),
  findEmployee: (id: string) =>
    read("employees").find((e) => e.id === id) ?? null,
  saveEmployees: (rows: Employee[]) => write("employees", rows),

  // Advances
  listAdvances: () => read("advances"),
  findAdvance: (id: string) =>
    read("advances").find((a) => a.id === id) ?? null,
  saveAdvances: (rows: Advance[]) => write("advances", rows),

  // Documents
  listDocuments: () => read("documents"),
  findDocument: (id: string) =>
    read("documents").find((d) => d.id === id) ?? null,
  saveDocuments: (rows: PersonDocument[]) => write("documents", rows),
};
