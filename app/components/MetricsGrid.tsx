import type { ReactNode } from "react";
import type { ProfileMetrics } from "@/lib/dashboard-data";
import { Tooltip } from "./Tooltip";

function brl(n: number): string {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function num(n: number): string {
  return n.toLocaleString("pt-BR");
}

function Delta({ value, invert = false }: { value: number; invert?: boolean }) {
  const positive = invert ? value < 0 : value > 0;
  const negative = invert ? value > 0 : value < 0;
  const tone = positive
    ? "text-emerald-400"
    : negative
      ? "text-rose-400"
      : "text-neutral-500";
  const sign = value > 0 ? "+" : "";
  return (
    <span className={`text-xs tabular-nums ${tone}`}>
      {sign}
      {value.toFixed(1)}%
    </span>
  );
}

function Card({
  label,
  value,
  delta,
  invert = false,
  tooltip,
  deltaTooltip,
}: {
  label: string;
  value: string;
  delta: number;
  invert?: boolean;
  tooltip: ReactNode;
  deltaTooltip: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-5">
      <div className="text-[10px] uppercase tracking-wider text-neutral-500">
        <Tooltip content={tooltip}>
          <span>{label}</span>
        </Tooltip>
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="text-2xl font-semibold tabular-nums text-neutral-100">{value}</div>
        <Delta value={delta} invert={invert} />
      </div>
      <div className="mt-1 text-[10px] text-neutral-600">
        <Tooltip content={deltaTooltip}>
          <span>vs 3 dias anteriores</span>
        </Tooltip>
      </div>
    </div>
  );
}

const COMPARISON_TOOLTIP = (
  <>
    Comparação entre os <span className="text-neutral-100">últimos 3 dias completos</span> (sem
    incluir hoje) e os <span className="text-neutral-100">3 dias imediatamente anteriores</span>.
    Verde = melhorando, vermelho = piorando.
  </>
);

export function MetricsGrid({ metrics }: { metrics: ProfileMetrics }) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card
        label="Investimento (3d)"
        value={brl(metrics.spend)}
        delta={metrics.spendDelta}
        tooltip={
          <>
            Soma do valor gasto em todas as contas ativas selecionadas nos{" "}
            <span className="text-neutral-100">últimos 3 dias completos</span>. Vem direto do
            campo <code className="rounded bg-neutral-800 px-1">spend</code> da Meta Ads API.
          </>
        }
        deltaTooltip={COMPARISON_TOOLTIP}
      />
      <Card
        label="Total de leads (3d)"
        value={num(metrics.leads)}
        delta={metrics.leadsDelta}
        tooltip={
          <>
            Soma de leads das contas selecionadas em <span className="text-neutral-100">todas as
            fontes</span>: Formulário da Meta (<code>lead_grouped</code>), conversa iniciada por
            WhatsApp/Messenger (<code>messaging_conversation_started_7d</code>) e Conversões
            Personalizadas configuradas no Events Manager.
          </>
        }
        deltaTooltip={COMPARISON_TOOLTIP}
      />
      <Card
        label="CTR médio"
        value={`${metrics.ctr.toFixed(2)}%`}
        delta={metrics.ctrDelta}
        tooltip={
          <>
            <span className="text-neutral-100">Click-Through Rate</span> = cliques ÷ impressões ×
            100. Calculado de forma ponderada (soma de cliques ÷ soma de impressões de todas as
            contas), não como média simples. Mede o quanto os anúncios chamam atenção.
          </>
        }
        deltaTooltip={COMPARISON_TOOLTIP}
      />
      <Card
        label="CPC médio"
        value={brl(metrics.cpc)}
        delta={metrics.cpcDelta}
        invert
        tooltip={
          <>
            <span className="text-neutral-100">Custo por Clique</span> = valor gasto ÷ cliques.
            Ponderado pelo gasto de cada conta. Aqui <span className="text-emerald-300">verde
            significa cair</span> (mais cliques pelo mesmo investimento) e{" "}
            <span className="text-rose-300">vermelho significa subir</span>.
          </>
        }
        deltaTooltip={COMPARISON_TOOLTIP}
      />
    </section>
  );
}
