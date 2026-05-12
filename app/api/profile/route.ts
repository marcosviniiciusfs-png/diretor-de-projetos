import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PROFILE_COOKIE, listProfiles, type ProfileId } from "@/lib/profiles";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = body?.id as ProfileId | undefined;
  if (!id || !listProfiles().some((p) => p.id === id)) {
    return NextResponse.json({ error: "Perfil inválido" }, { status: 400 });
  }
  const store = await cookies();
  store.set(PROFILE_COOKIE, id, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return NextResponse.json({ ok: true, id });
}
