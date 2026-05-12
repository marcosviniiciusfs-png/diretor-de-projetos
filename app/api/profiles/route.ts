import { NextResponse } from "next/server";
import {
  readStoredProfiles,
  writeStoredProfiles,
  slugify,
  type StoredProfile,
} from "@/lib/profiles-store";
import { listProfiles } from "@/lib/profiles";
import { getMe } from "@/lib/meta-ads";

export const dynamic = "force-dynamic";

const VALID_COLORS = new Set([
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
]);

export async function GET() {
  const all = listProfiles();
  const stored = await readStoredProfiles();
  const storedIds = new Set(stored.map((p) => p.id));
  return NextResponse.json({
    profiles: all.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      source: p.source,
      editable: storedIds.has(p.id),
    })),
  });
}

type Payload = {
  name?: unknown;
  token?: unknown;
  color?: unknown;
  appId?: unknown;
  appSecret?: unknown;
};

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Payload | null;
  if (!body) {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const color = typeof body.color === "string" ? body.color.trim() : "";
  const appId =
    typeof body.appId === "string" && body.appId.trim().length > 0
      ? body.appId.trim()
      : null;
  const appSecret =
    typeof body.appSecret === "string" && body.appSecret.trim().length > 0
      ? body.appSecret.trim()
      : null;

  if (!name) return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
  if (!token) return NextResponse.json({ error: "Token é obrigatório." }, { status: 400 });
  if (token.length < 20) {
    return NextResponse.json({ error: "Token muito curto — verifique." }, { status: 400 });
  }
  if (!VALID_COLORS.has(color)) {
    return NextResponse.json({ error: "Cor inválida." }, { status: 400 });
  }

  const id = slugify(name);
  if (!id) {
    return NextResponse.json(
      { error: "Nome não gera identificador válido." },
      { status: 400 },
    );
  }

  // Valida o token contra a Graph API antes de salvar.
  try {
    await getMe(token);
  } catch (e) {
    return NextResponse.json(
      {
        error: `Token rejeitado pela Meta: ${e instanceof Error ? e.message : String(e)}`,
      },
      { status: 400 },
    );
  }

  const existing = await readStoredProfiles();
  const upserted: StoredProfile = { id, name, color, token, appId, appSecret };
  const next = [...existing.filter((p) => p.id !== id), upserted];
  await writeStoredProfiles(next);

  return NextResponse.json({ ok: true, profile: { id, name, color } });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id obrigatório." }, { status: 400 });
  const existing = await readStoredProfiles();
  const next = existing.filter((p) => p.id !== id);
  if (next.length === existing.length) {
    return NextResponse.json(
      { error: "Perfil não encontrado ou não editável." },
      { status: 404 },
    );
  }
  await writeStoredProfiles(next);
  return NextResponse.json({ ok: true });
}
