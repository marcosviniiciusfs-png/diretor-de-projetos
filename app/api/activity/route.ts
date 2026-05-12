import { NextResponse } from "next/server";
import { generateBacklog, generateEvent } from "@/lib/activity-feed";
import { listProfiles, type ProfileId } from "@/lib/profiles";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const profileId = (url.searchParams.get("profile") ?? "mateus") as ProfileId;
  const initial = url.searchParams.get("initial") === "1";

  if (!listProfiles().some((p) => p.id === profileId)) {
    return NextResponse.json({ error: "Perfil inválido" }, { status: 400 });
  }

  if (initial) {
    return NextResponse.json({ events: generateBacklog(profileId, 10) });
  }

  const newCount = Math.random() < 0.6 ? 1 : Math.random() < 0.85 ? 2 : 0;
  const events = Array.from({ length: newCount }, () => generateEvent(profileId));
  return NextResponse.json({ events });
}
