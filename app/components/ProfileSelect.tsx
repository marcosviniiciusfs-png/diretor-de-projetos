"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Profile, ProfileId } from "@/lib/profiles";

export function ProfileSelect({
  profiles,
  activeId,
}: {
  profiles: Profile[];
  activeId: ProfileId;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = e.target.value as ProfileId;
    start(async () => {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      router.refresh();
    });
  }

  return (
    <select
      value={activeId}
      onChange={handleChange}
      disabled={pending}
      className="w-full rounded border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700 disabled:opacity-60"
    >
      {profiles.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
