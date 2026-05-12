import { promises as fsAsync } from "fs";
import fs from "fs";
import path from "path";

export type StoredProfile = {
  id: string;
  name: string;
  color: string;
  token: string;
  appId?: string | null;
  appSecret?: string | null;
};

const STORE_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(STORE_DIR, "profiles.json");

function safeParse(raw: string): StoredProfile[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is StoredProfile =>
        p &&
        typeof p.id === "string" &&
        typeof p.name === "string" &&
        typeof p.color === "string" &&
        typeof p.token === "string",
    );
  } catch {
    return [];
  }
}

/**
 * Versão síncrona — usada em pontos do servidor onde o tempo de I/O é
 * desprezível (arquivo pequeno) e o caller é sync. Retorna [] se o
 * arquivo não existir ou estiver corrompido.
 */
export function readStoredProfilesSync(): StoredProfile[] {
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    return safeParse(raw);
  } catch {
    return [];
  }
}

export async function readStoredProfiles(): Promise<StoredProfile[]> {
  try {
    const raw = await fsAsync.readFile(STORE_PATH, "utf8");
    return safeParse(raw);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function writeStoredProfiles(profiles: StoredProfile[]): Promise<void> {
  await fsAsync.mkdir(STORE_DIR, { recursive: true });
  await fsAsync.writeFile(STORE_PATH, JSON.stringify(profiles, null, 2), "utf8");
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
}
