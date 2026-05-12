"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ProfileRow = {
  id: string;
  name: string;
  color: string;
  source: "env" | "store";
  editable: boolean;
};

const COLORS = [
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

const COLOR_BG: Record<string, string> = {
  sky: "bg-sky-500",
  emerald: "bg-emerald-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  cyan: "bg-cyan-500",
  fuchsia: "bg-fuchsia-500",
  lime: "bg-lime-500",
  orange: "bg-orange-500",
  pink: "bg-pink-500",
  teal: "bg-teal-500",
  indigo: "bg-indigo-500",
};

export function ProfilesSettings() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [appId, setAppId] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [color, setColor] = useState("sky");
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch("/api/profiles")
      .then((r) => r.json())
      .then((j) => setProfiles(j.profiles ?? []))
      .catch(() => setError("Falha ao carregar perfis."))
      .finally(() => setLoading(false));
  }, [open]);

  function resetForm() {
    setName("");
    setToken("");
    setAppId("");
    setAppSecret("");
    setColor("sky");
    setShowToken(false);
    setError(null);
    setInfo(null);
  }

  async function refresh() {
    const r = await fetch("/api/profiles");
    const j = await r.json();
    setProfiles(j.profiles ?? []);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSaving(true);
    try {
      const r = await fetch("/api/profiles", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          token,
          color,
          appId: appId || undefined,
          appSecret: appSecret || undefined,
        }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error ?? `Erro ${r.status}`);
      } else {
        setInfo(`Perfil "${name}" salvo.`);
        resetForm();
        await refresh();
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, profileName: string) {
    if (!confirm(`Remover o perfil "${profileName}"?`)) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/profiles?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(j.error ?? `Erro ${r.status}`);
      } else {
        await refresh();
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded p-1 text-neutral-500 hover:bg-neutral-900 hover:text-neutral-200"
        aria-label="Configurar perfis"
        title="Configurar perfis"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-6 pt-16"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-lg border border-neutral-800 bg-neutral-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
              <h2 className="text-sm font-semibold tracking-tight text-neutral-100">
                Configurar perfis
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-1 text-neutral-500 hover:bg-neutral-900 hover:text-neutral-200"
                aria-label="Fechar"
              >
                ✕
              </button>
            </header>

            <div className="max-h-[70vh] overflow-y-auto p-5">
              <section className="mb-6">
                <h3 className="mb-2 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                  Perfis existentes
                </h3>
                {loading ? (
                  <p className="text-xs text-neutral-500">Carregando…</p>
                ) : profiles.length === 0 ? (
                  <p className="text-xs text-neutral-500">Nenhum perfil ainda.</p>
                ) : (
                  <ul className="divide-y divide-neutral-800 rounded border border-neutral-800">
                    {profiles.map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center gap-3 px-3 py-2 text-sm"
                      >
                        <span className={`size-3 rounded-full ${COLOR_BG[p.color] ?? "bg-neutral-500"}`} />
                        <span className="flex-1 text-neutral-200">{p.name}</span>
                        <span className="font-mono text-[10px] text-neutral-500">
                          {p.id}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                            p.source === "store"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-neutral-800 text-neutral-400"
                          }`}
                        >
                          {p.source === "store" ? "ui" : "env"}
                        </span>
                        {p.editable ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.name)}
                            disabled={saving}
                            className="rounded border border-rose-700/50 px-2 py-0.5 text-[10px] text-rose-300 hover:bg-rose-900/30 disabled:opacity-50"
                          >
                            Remover
                          </button>
                        ) : (
                          <span
                            className="text-[10px] text-neutral-600"
                            title="Perfil vem de .env.local — só pode ser editado lá"
                          >
                            (env-only)
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <h3 className="mb-2 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                  Adicionar / atualizar perfil
                </h3>
                <form onSubmit={handleSave} className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-500">
                      Nome
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      maxLength={48}
                      placeholder="Ex.: João Silva"
                      className="w-full rounded border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700"
                    />
                    <p className="mt-1 text-[10px] text-neutral-600">
                      Reusar um nome existente sobrescreve esse perfil.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-500">
                      <span>Access Token (Graph API) *</span>
                      <button
                        type="button"
                        onClick={() => setShowToken((v) => !v)}
                        className="normal-case tracking-normal text-neutral-400 hover:text-neutral-200"
                      >
                        {showToken ? "ocultar" : "mostrar"}
                      </button>
                    </label>
                    <input
                      type={showToken ? "text" : "password"}
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      required
                      placeholder="EAA..."
                      className="w-full rounded border border-neutral-800 bg-neutral-900 px-3 py-1.5 font-mono text-xs text-neutral-100 outline-none focus:border-neutral-700"
                    />
                    <p className="mt-1 text-[10px] text-neutral-600">
                      Cole o token gerado em{" "}
                      <a
                        href="https://developers.facebook.com/tools/explorer/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-400 hover:underline"
                      >
                        developers.facebook.com/tools/explorer
                      </a>
                      . Será validado contra a Meta antes de salvar.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-500">
                        App ID (opcional)
                      </label>
                      <input
                        type="text"
                        value={appId}
                        onChange={(e) => setAppId(e.target.value)}
                        placeholder="1234567890"
                        className="w-full rounded border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-500">
                        App Secret (opcional)
                      </label>
                      <input
                        type="password"
                        value={appSecret}
                        onChange={(e) => setAppSecret(e.target.value)}
                        placeholder="abcd1234ef..."
                        className="w-full rounded border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 outline-none focus:border-neutral-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-500">
                      Cor
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColor(c)}
                          aria-label={c}
                          className={`size-6 rounded-full ${COLOR_BG[c]} ${
                            color === c
                              ? "ring-2 ring-neutral-100 ring-offset-2 ring-offset-neutral-950"
                              : "opacity-60 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div className="rounded border border-rose-700/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
                      {error}
                    </div>
                  )}
                  {info && (
                    <div className="rounded border border-emerald-700/50 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-300">
                      {info}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                      }}
                      disabled={saving}
                      className="rounded border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-900 disabled:opacity-50"
                    >
                      Limpar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded bg-sky-500 px-4 py-1.5 text-xs font-medium text-neutral-50 hover:bg-sky-400 disabled:opacity-50"
                    >
                      {saving ? "Salvando…" : "Salvar perfil"}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
