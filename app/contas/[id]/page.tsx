import Link from "next/link";
import { getAccountInsights, listCampaigns } from "@/lib/meta-ads";
import { getActiveToken } from "@/lib/profiles";
import { TokenMissing } from "@/app/components/TokenMissing";

export const dynamic = "force-dynamic";

function brl(valor: string | undefined) {
  if (!valor) return "R$ 0,00";
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function num(valor: string | undefined) {
  if (!valor) return "0";
  return Number(valor).toLocaleString("pt-BR");
}

export default async function ContaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile, token } = await getActiveToken();

  if (!token) {
    return <TokenMissing profile={profile} />;
  }

  const [insights, campaigns] = await Promise.all([
    getAccountInsights(id, token).catch(() => null),
    listCampaigns(id, token).catch(() => []),
  ]);

  return (
    <main className="px-8 py-10">
      <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">
        ← Voltar ao painel
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-neutral-100">{id}</h1>
      <p className="text-sm text-neutral-500">
        Perfil: {profile.name} · Últimos 30 dias
      </p>

      {insights ? (
        <section className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Investimento" value={brl(insights.spend)} />
          <Stat label="Impressões" value={num(insights.impressions)} />
          <Stat label="Cliques" value={num(insights.clicks)} />
          <Stat label="CTR" value={`${Number(insights.ctr ?? 0).toFixed(2)}%`} />
          <Stat label="CPC" value={brl(insights.cpc)} />
          <Stat label="CPM" value={brl(insights.cpm)} />
          <Stat label="Alcance" value={num(insights.reach)} />
        </section>
      ) : (
        <p className="mt-8 rounded-lg border border-neutral-800 bg-neutral-950 p-5 text-sm text-neutral-400">
          Sem dados de insights nos últimos 30 dias.
        </p>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-medium text-neutral-200">
          Campanhas ({campaigns.length})
        </h2>
        <div className="overflow-hidden rounded-lg border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-left text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Objetivo</th>
                <th className="px-4 py-3 font-medium">Status efetivo</th>
                <th className="px-4 py-3 text-right font-medium">Orçamento diário</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {campaigns.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-neutral-500">
                    Nenhuma campanha encontrada.
                  </td>
                </tr>
              )}
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-neutral-900/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-neutral-200">{c.name}</div>
                    <div className="text-xs text-neutral-500">{c.id}</div>
                  </td>
                  <td className="px-4 py-3 text-neutral-300">{c.objective ?? "—"}</td>
                  <td className="px-4 py-3 text-neutral-300">{c.effective_status ?? c.status}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-neutral-200">
                    {c.daily_budget
                      ? brl(String(Number(c.daily_budget) / 100))
                      : c.lifetime_budget
                        ? brl(String(Number(c.lifetime_budget) / 100)) + " (total)"
                        : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
      <div className="text-xs uppercase tracking-wider text-neutral-500">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums text-neutral-100">{value}</div>
    </div>
  );
}
