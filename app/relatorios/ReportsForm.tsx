"use client";

import { useMemo, useState } from "react";

type Account = { id: string; name: string };

export function ReportsForm({
  accounts,
  defaultSince,
  defaultUntil,
}: {
  accounts: Account[];
  defaultSince: string;
  defaultUntil: string;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [since, setSince] = useState(defaultSince);
  const [until, setUntil] = useState(defaultUntil);
  const [busy, setBusy] = useState<"csv" | "pdf" | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      accounts.filter((a) => a.name.toLowerCase().includes(filter.toLowerCase())),
    [accounts, filter],
  );

  const allSelected = filtered.length > 0 && filtered.every((a) => selected.has(a.id));

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        for (const a of filtered) next.delete(a.id);
      } else {
        for (const a of filtered) next.add(a.id);
      }
      return next;
    });
  }

  async function generate(format: "csv" | "pdf") {
    if (selected.size === 0) {
      setMsg("Selecione ao menos uma conta.");
      return;
    }
    setBusy(format);
    setMsg(null);
    try {
      const params = new URLSearchParams({ since, until, format });
      Array.from(selected).forEach((id) => params.append("account", id));
      const r = await fetch(`/api/reports?${params.toString()}`);
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.error ?? `Erro ${r.status}`);
      }
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio-${since}_${until}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMsg(`Relatório ${format.toUpperCase()} gerado (${selected.size} contas).`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-lg border border-neutral-800 bg-neutral-950">
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-800 p-4">
          <input
            type="text"
            placeholder="Filtrar contas..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="flex-1 min-w-[200px] rounded border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700"
          />
          <button
            type="button"
            onClick={toggleAll}
            className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800"
          >
            {allSelected ? "Desmarcar visíveis" : "Selecionar visíveis"}
          </button>
          <span className="text-xs text-neutral-500">
            {selected.size} de {accounts.length} selecionadas
          </span>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto divide-y divide-neutral-800">
          {filtered.map((a) => (
            <li key={a.id}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm hover:bg-neutral-900/50">
                <input
                  type="checkbox"
                  checked={selected.has(a.id)}
                  onChange={() => toggle(a.id)}
                  className="size-4 accent-sky-500"
                />
                <span className="flex-1 text-neutral-200">{a.name}</span>
                <span className="font-mono text-[10px] text-neutral-500">{a.id}</span>
              </label>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-neutral-500">
              Nenhuma conta corresponde ao filtro.
            </li>
          )}
        </ul>
      </section>

      <aside className="rounded-lg border border-neutral-800 bg-neutral-950 p-5 h-fit">
        <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">
          Período
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-xs text-neutral-400">
            De
            <input
              type="date"
              value={since}
              max={until}
              onChange={(e) => setSince(e.target.value)}
              className="rounded border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-neutral-400">
            Até
            <input
              type="date"
              value={until}
              min={since}
              onChange={(e) => setUntil(e.target.value)}
              className="rounded border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => generate("csv")}
            disabled={busy !== null}
            className="rounded bg-sky-500 px-4 py-2 text-sm font-medium text-neutral-50 hover:bg-sky-400 disabled:opacity-50"
          >
            {busy === "csv" ? "Gerando CSV..." : "Gerar CSV"}
          </button>
          <button
            type="button"
            onClick={() => generate("pdf")}
            disabled={busy !== null}
            className="rounded border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-100 hover:bg-neutral-800 disabled:opacity-50"
          >
            {busy === "pdf" ? "Gerando PDF..." : "Gerar PDF"}
          </button>
        </div>

        {msg && (
          <p className="mt-4 rounded border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-300">
            {msg}
          </p>
        )}
      </aside>
    </div>
  );
}
