import { cookies } from "next/headers";
import { readStoredProfilesSync, type StoredProfile } from "./profiles-store";

export type ProfileId = string;

export type Profile = {
  id: ProfileId;
  name: string;
  color: string;
  /** Fonte do perfil: "env" (vem de .env.local) ou "store" (criado via UI). */
  source: "env" | "store";
};

export type ProfileCredentials = {
  token: string;
  appId: string | null;
  appSecret: string | null;
};

export const PROFILE_COOKIE = "active_profile";

const PALETTE = [
  "sky",
  "emerald",
  "violet",
  "amber",
  "rose",
  "cyan",
  "fuchsia",
  "lime",
  "orange",
  "pink",
  "teal",
  "indigo",
];

function envValue(key: string): string | null {
  const v = process.env[key];
  return v && v.length > 0 ? v : null;
}

function discoverEnvProfiles(): Profile[] {
  const found: Profile[] = [];
  let colorIdx = 0;
  for (const key of Object.keys(process.env)) {
    const m = /^META_TOKEN_(.+)$/.exec(key);
    if (!m) continue;
    const upper = m[1];
    if (upper === "UNIVERSAL") continue;
    const value = process.env[key];
    if (!value || value.length === 0) continue;
    const slug = upper.toLowerCase();
    const name =
      process.env[`META_NAME_${upper}`] ||
      slug.charAt(0).toUpperCase() + slug.slice(1);
    const color =
      process.env[`META_COLOR_${upper}`] || PALETTE[colorIdx % PALETTE.length];
    found.push({ id: slug, name, color, source: "env" });
    colorIdx += 1;
  }
  return found;
}

/**
 * Lista todos os perfis disponíveis. Combina:
 *   1. Perfis vindos de .env.local (qualquer META_TOKEN_<SLUG>).
 *   2. Perfis criados via engrenagem na UI (gravados em data/profiles.json).
 *
 * Em caso de id duplicado, o perfil do arquivo (UI) sobrescreve o do env.
 * `META_TOKEN_UNIVERSAL` sozinho NÃO cria perfis — serve apenas como
 * fallback de credenciais quando algum perfil específico não tem token
 * próprio definido.
 */
export function listProfiles(): Profile[] {
  const env = discoverEnvProfiles();
  const stored = readStoredProfilesSync();
  const merged = new Map<string, Profile>();
  for (const p of env) merged.set(p.id, p);
  for (const p of stored) {
    merged.set(p.id, {
      id: p.id,
      name: p.name,
      color: p.color,
      source: "store",
    });
  }
  return Array.from(merged.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
}

export function getProfile(id: string | undefined): Profile {
  const profiles = listProfiles();
  return (
    profiles.find((p) => p.id === id) ??
    profiles[0] ?? { id: "default", name: "Padrão", color: "sky", source: "env" }
  );
}

/**
 * Retorna as credenciais Meta do perfil.
 *
 * Ordem de busca:
 *   1. Arquivo data/profiles.json (perfil criado via UI) — se o id casar.
 *   2. Env vars específicas do perfil (META_TOKEN_<SLUG>, etc).
 *   3. Env vars globais (META_TOKEN_UNIVERSAL, META_APP_ID, META_APP_SECRET).
 */
export function getProfileCredentials(profile: Profile): ProfileCredentials | null {
  const stored = readStoredProfilesSync().find((p) => p.id === profile.id);
  if (stored && stored.token && stored.token.length > 0) {
    return {
      token: stored.token,
      appId: stored.appId ?? null,
      appSecret: stored.appSecret ?? null,
    };
  }

  const upper = profile.id.toUpperCase();
  const token =
    envValue(`META_TOKEN_${upper}`) ?? envValue("META_TOKEN_UNIVERSAL");
  if (!token) return null;
  const appId =
    envValue(`META_APP_ID_${upper}`) ?? envValue("META_APP_ID");
  const appSecret =
    envValue(`META_APP_SECRET_${upper}`) ?? envValue("META_APP_SECRET");
  return { token, appId, appSecret };
}

export async function getActiveProfile(): Promise<Profile> {
  const store = await cookies();
  const id = store.get(PROFILE_COOKIE)?.value;
  return getProfile(id);
}

export async function getActiveToken(): Promise<{ profile: Profile; token: string | null }> {
  const profile = await getActiveProfile();
  const creds = getProfileCredentials(profile);
  return { profile, token: creds?.token ?? null };
}

export function requireToken(profile: Profile): string {
  const creds = getProfileCredentials(profile);
  if (!creds?.token) {
    throw new Error(
      `Token não configurado para o perfil "${profile.name}". ` +
        `Adicione via engrenagem de configuração ou defina META_TOKEN_${profile.id.toUpperCase()} em .env.local.`,
    );
  }
  return creds.token;
}

export type { StoredProfile };
