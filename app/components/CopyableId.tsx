"use client";

import { useState } from "react";

export function CopyableId({
  value,
  label,
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={`Copiar ${label ?? "ID"}: ${value}`}
      className={`group relative inline-flex items-center gap-1 rounded border border-neutral-800 bg-neutral-900/60 px-1.5 py-0.5 font-mono text-[10px] text-neutral-400 transition hover:border-neutral-700 hover:bg-neutral-900 hover:text-neutral-200 ${className}`}
    >
      <span className="tabular-nums">{value}</span>
      {copied ? (
        <span className="copy-toast text-emerald-400">✓ Copiado</span>
      ) : (
        <span className="text-neutral-600 group-hover:text-neutral-400">⧉</span>
      )}
    </button>
  );
}
