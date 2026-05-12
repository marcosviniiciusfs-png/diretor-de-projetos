import type { TickerEntry } from "@/lib/ticker";
import { Tooltip } from "./Tooltip";

function formatDelta(d: number): string {
  const sign = d >= 0 ? "+" : "";
  return `${sign}${d.toFixed(0)}%`;
}

function fmtBrl(n: number): string {
  return "R$ " + n.toFixed(2).replace(".", ",");
}

function leadsColor(delta: number, variant: "loser" | "winner"): string {
  if (variant === "winner") return delta >= 0 ? "text-emerald-300" : "text-neutral-400";
  return delta < 0 ? "text-rose-300" : "text-neutral-400";
}

function cplColor(delta: number, variant: "loser" | "winner"): string {
  if (variant === "winner") return delta <= 0 ? "text-emerald-300" : "text-neutral-400";
  return delta > 0 ? "text-rose-300" : "text-neutral-400";
}

function TickerLine({
  entries,
  variant,
  empty,
}: {
  entries: TickerEntry[];
  variant: "loser" | "winner";
  empty: string;
}) {
  const colorBg = variant === "loser" ? "bg-rose-950/40" : "bg-emerald-950/40";
  const colorText = variant === "loser" ? "text-rose-300" : "text-emerald-300";
  const arrow = variant === "loser" ? "↓" : "↑";
  const dur = `${Math.max(35, Math.min(120, entries.length * 10))}s`;

  if (entries.length === 0) {
    return (
      <div
        className={`overflow-hidden border-b border-neutral-800 ${colorBg} px-4 py-2 text-xs ${colorText}`}
      >
        {empty}
      </div>
    );
  }

  const items = (
    <>
      {entries.map((e, i) => (
        <span
          key={`${e.accountId}-${i}`}
          className="ticker-item mx-6 inline-flex items-center gap-2 text-xs"
        >
          <span className={`font-medium ${colorText}`}>
            {arrow} {e.accountName}
          </span>
          <span className="text-neutral-500">·</span>
          <span className="text-neutral-300">Leads</span>
          <span className={`tabular-nums ${leadsColor(e.leads.delta, variant)}`}>
            {formatDelta(e.leads.delta)}
          </span>
          <span className="text-neutral-500 tabular-nums">
            ({e.leads.curr} vs {e.leads.prev})
          </span>
          <span className="text-neutral-500">·</span>
          <span className="text-neutral-300">CPL</span>
          <span className={`tabular-nums ${cplColor(e.cpl.delta, variant)}`}>
            {formatDelta(e.cpl.delta)}
          </span>
          <span className="text-neutral-500 tabular-nums">
            ({fmtBrl(e.cpl.curr)} vs {fmtBrl(e.cpl.prev)})
          </span>
        </span>
      ))}
    </>
  );

  const reverse = variant === "loser" ? " ticker-track-reverse" : "";

  return (
    <div className={`overflow-hidden border-b border-neutral-800 ${colorBg}`}>
      <div
        className={`ticker-track py-2${reverse}`}
        style={{ ["--ticker-duration" as string]: dur }}
      >
        <div className="ticker-item inline-flex flex-nowrap pr-12">{items}</div>
        <div className="ticker-item inline-flex flex-nowrap pr-12" aria-hidden>
          {items}
        </div>
      </div>
    </div>
  );
}

export function Ticker({
  losers,
  winners,
}: {
  losers: TickerEntry[];
  winners: TickerEntry[];
}) {
  return (
    <div className="border-y border-neutral-800">
      <div className="flex items-center gap-3 border-b border-neutral-800 bg-neutral-950/80 px-4 py-1 text-[10px] uppercase tracking-wider text-neutral-500">
        <Tooltip
          side="bottom"
          width="w-80"
          content={
            <>
              Contas em <span className="text-rose-300">queda</span> nos últimos 3 dias vs. os 3
              dias anteriores. Critérios: queda de leads ≥ 15% ou aumento de CPL ≥ 25%. Conta
              precisa ter gasto ≥ R$ 30 em algum dos períodos para entrar.
            </>
          }
        >
          <span className="text-rose-400">↓ Em queda</span>
        </Tooltip>
        <span className="text-neutral-700">/</span>
        <Tooltip
          side="bottom"
          width="w-80"
          content={
            <>
              Contas em <span className="text-emerald-300">alta</span> nos últimos 3 dias vs. os 3
              dias anteriores. Critérios: alta de leads ≥ 20% ou queda de CPL ≥ 20%. Conta precisa
              ter gasto ≥ R$ 30 em algum dos períodos para entrar.
            </>
          }
        >
          <span className="text-emerald-400">↑ Em alta</span>
        </Tooltip>
        <span className="ml-auto text-neutral-600 normal-case tracking-normal">
          Passe o mouse para pausar
        </span>
      </div>
      <TickerLine
        entries={losers}
        variant="loser"
        empty="Sem contas em queda significativa nos últimos 3 dias."
      />
      <TickerLine
        entries={winners}
        variant="winner"
        empty="Sem contas em alta significativa nos últimos 3 dias."
      />
    </div>
  );
}
