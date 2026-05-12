import Link from "next/link";
import type { AccountSummary } from "@/lib/dashboard-data";
import { CopyableId } from "./CopyableId";
import { Tooltip } from "./Tooltip";

function brl(n: number): string {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function num(n: number): string {
  return n.toLocaleString("pt-BR");
}

function Delta({ value }: { value: number }) {
  const tone = value > 0 ? "text-emerald-400" : value < 0 ? "text-rose-400" : "text-neutral-500";
  const sign = value > 0 ? "+" : "";
  return (
    <span className={`ml-1 text-[10px] tabular-nums ${tone}`}>
      ({sign}
      {value.toFixed(0)}%)
    </span>
  );
}

export function AccountCard({ summary }: { summary: AccountSummary }) {
  const { account, topCampaigns } = summary;
  return (
    <article className="rounded-lg border border-neutral-800 bg-neutral-950">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 px-5 py-3">
        <div className="flex flex-col gap-1">
          <Tooltip
            content={
              <>
                Clique para abrir a página detalhada da conta com todas as campanhas, conjuntos
                de anúncios e métricas históricas.
              </>
            }
            side="bottom"
          >
            <Link
              href={`/contas/${account.id}`}
              className="text-base font-medium text-neutral-100 hover:text-sky-300"
            >
              {account.name}
            </Link>
          </Tooltip>
          <CopyableId value={account.id} label="ID da conta" />
        </div>
        <div className="flex items-center gap-2">
          <Tooltip
            side="bottom"
            content={
              <>
                Top {topCampaigns.length} campanhas com mais leads nos últimos 3 dias (desempate
                por valor gasto). Apenas campanhas com gasto ou leads no período entram aqui.
              </>
            }
          >
            <span className="rounded-full border border-neutral-700 bg-neutral-900 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neutral-400">
              Top {topCampaigns.length} campanhas
            </span>
          </Tooltip>
        </div>
      </header>

      {topCampaigns.length === 0 ? (
        <div className="px-5 py-6 text-sm text-neutral-500">
          Sem campanhas com gasto ou leads nos últimos 3 dias.
        </div>
      ) : (
        <table className="w-full text-xs">
          <thead className="bg-neutral-900/50 text-left text-neutral-500">
            <tr>
              <th className="px-4 py-2 font-medium">
                <Tooltip
                  side="bottom"
                  content={
                    <>
                      Nome da campanha conforme cadastrado na Meta + ID da campanha (clique para
                      copiar). Quando disponível, também mostra o anúncio com mais leads no
                      período.
                    </>
                  }
                >
                  <span>Nome / IDs</span>
                </Tooltip>
              </th>
              <th className="px-3 py-2 font-medium text-right">
                <Tooltip
                  side="bottom"
                  content={
                    <>
                      <span className="text-neutral-100">Custo por Lead</span> = valor gasto ÷
                      número de leads no período. Só é exibido quando há leads; senão mostra "—".
                    </>
                  }
                >
                  <span>CPL</span>
                </Tooltip>
              </th>
              <th className="px-3 py-2 font-medium text-right">
                <Tooltip
                  side="bottom"
                  content={
                    <>
                      Total de leads gerados pela campanha nos últimos 3 dias (Formulário da Meta,
                      WhatsApp e Conversões Personalizadas somados). Entre parênteses, a variação
                      percentual em relação aos 3 dias anteriores.
                    </>
                  }
                >
                  <span>Leads 3d</span>
                </Tooltip>
              </th>
              <th className="px-3 py-2 font-medium text-right">
                <Tooltip
                  side="bottom"
                  content={
                    <>
                      <span className="text-neutral-100">Click-Through Rate</span> da campanha =
                      cliques ÷ impressões × 100.
                    </>
                  }
                >
                  <span>CTR</span>
                </Tooltip>
              </th>
              <th className="px-4 py-2 font-medium text-right">
                <Tooltip
                  side="bottom"
                  content={
                    <>
                      <span className="text-neutral-100">Conv</span>: quantidade de Conversões
                      Personalizadas registradas pelo Pixel/CAPI no período.
                      <br />
                      <span className="text-neutral-100">CR (Connect Rate)</span>: Conv ÷ cliques ×
                      100 — mede a taxa de conversão de quem clicou.
                      <br />
                      "—" significa que a campanha não usa Conversão Personalizada como objetivo.
                    </>
                  }
                >
                  <span>Conv / CR</span>
                </Tooltip>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {topCampaigns.map((c) => (
              <tr key={c.campaignId} className="align-top">
                <td className="px-4 py-3">
                  <div className="text-sm font-medium text-neutral-200">{c.campaignName}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <CopyableId value={c.campaignId} label="ID da campanha" />
                    {c.topAdId && (
                      <CopyableId value={c.topAdId} label="ID do anúncio top" />
                    )}
                  </div>
                  {c.topAdName && (
                    <div className="mt-1 text-[10px] text-neutral-500">
                      Anúncio top: {c.topAdName}
                    </div>
                  )}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-neutral-200">
                  {c.leads > 0 ? brl(c.cpl) : "—"}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-neutral-200">
                  {num(c.leads)}
                  <Delta value={c.leadsDelta} />
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-neutral-200">
                  {c.ctr.toFixed(2)}%
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {c.isCustomConversion ? (
                    <div className="flex flex-col items-end gap-1">
                      <Tooltip
                        side="top"
                        content={
                          <>
                            Esta campanha usa uma{" "}
                            <span className="text-neutral-100">Conversão Personalizada</span> como
                            evento de objetivo (configurada no Events Manager da Meta) em vez de
                            Formulário ou WhatsApp.
                          </>
                        }
                      >
                        <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-violet-300">
                          Conv custom
                        </span>
                      </Tooltip>
                      <span className="text-neutral-200">{num(c.customConv)}</span>
                      <span className="text-[10px] text-neutral-500">
                        CR {c.connectRate.toFixed(1)}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-neutral-600">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  );
}
