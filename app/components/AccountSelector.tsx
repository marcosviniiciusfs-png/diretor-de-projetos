"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Option = { id: string; name: string };

export function AccountSelector({
  accounts,
  selected,
}: {
  accounts: Option[];
  selected: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onChange(value: string) {
    startTransition(() => {
      const url = value === "" ? "/" : `/?account=${encodeURIComponent(value)}`;
      router.push(url);
      router.refresh();
    });
  }

  return (
    <label className="flex items-center gap-2 text-xs text-neutral-400">
      <span className="uppercase tracking-wider">Conta</span>
      <select
        value={selected ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={pending}
        className="rounded border border-neutral-800 bg-neutral-900 px-2 py-1 text-sm text-neutral-100 outline-none focus:border-neutral-700 disabled:opacity-50"
      >
        <option value="">Todas as contas ({accounts.length})</option>
        {accounts.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
      {pending && <span className="text-[10px] text-neutral-500">carregando…</span>}
    </label>
  );
}
