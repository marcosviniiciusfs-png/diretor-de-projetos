"use client";

import { useEffect, useRef, useState } from "react";
import type { ActivityEvent, ActivityType } from "@/lib/activity-feed";
import type { ProfileId } from "@/lib/profiles";

const TYPE_META: Record<ActivityType, { dot: string; label: string }> = {
  relatorio: { dot: "bg-sky-400", label: "Relatório" },
  analise: { dot: "bg-violet-400", label: "Análise" },
  meta: { dot: "bg-emerald-400", label: "Meta" },
  alerta: { dot: "bg-rose-400", label: "Alerta" },
};

const MAX_EVENTS = 30;
const POLL_MS = 3000;

export function ActivityFeed({ activeProfileId }: { activeProfileId: ProfileId }) {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    seen.current = new Set();
    setEvents([]);

    async function loadInitial() {
      const r = await fetch(`/api/activity?profile=${activeProfileId}&initial=1`);
      const j = await r.json();
      if (cancelled) return;
      const fresh: ActivityEvent[] = j.events ?? [];
      fresh.forEach((e) => seen.current.add(e.id));
      setEvents(fresh);
    }

    loadInitial();

    const id = setInterval(async () => {
      try {
        const r = await fetch(`/api/activity?profile=${activeProfileId}`);
        const j = await r.json();
        const fresh: ActivityEvent[] = (j.events ?? []).filter(
          (e: ActivityEvent) => !seen.current.has(e.id),
        );
        if (fresh.length === 0) return;
        fresh.forEach((e) => seen.current.add(e.id));
        setEvents((prev) => [...fresh, ...prev].slice(0, MAX_EVENTS));
      } catch {
        /* ignore */
      }
    }, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [activeProfileId]);

  return (
    <ul className="flex-1 overflow-y-auto px-2 pb-4">
      {events.length === 0 && (
        <li className="px-2 py-3 text-xs text-neutral-500">Carregando atividade…</li>
      )}
      {events.map((e) => (
        <li
          key={e.id}
          className="feed-item mb-1.5 rounded px-2 py-2 text-xs text-neutral-300 hover:bg-neutral-900"
        >
          <div className="flex items-center gap-2">
            <span className={`size-1.5 rounded-full ${TYPE_META[e.type].dot}`} />
            <span className="text-[10px] uppercase tracking-wider text-neutral-500">
              {TYPE_META[e.type].label}
            </span>
            <span className="ml-auto text-[10px] tabular-nums text-neutral-600">{e.hhmmss}</span>
          </div>
          <div className="mt-1 leading-snug text-neutral-200">{e.description}</div>
          <div className="mt-0.5 text-[10px] text-neutral-500">{e.profileName}</div>
        </li>
      ))}
    </ul>
  );
}
