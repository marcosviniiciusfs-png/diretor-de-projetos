import { Ticker } from "./components/Ticker";
import { MetricsGrid } from "./components/MetricsGrid";
import { AccountCard } from "./components/AccountCard";
import { AccountSelector } from "./components/AccountSelector";
import { TokenMissing } from "./components/TokenMissing";
import { Tooltip } from "./components/Tooltip";
import { getActiveToken, listProfiles } from "@/lib/profiles";
import { loadDashboard } from "@/lib/dashboard-data";
import { computeTicker, type TickerData } from "@/lib/ticker";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ account?: string }>;
}) {
  const sp = await searchParams;
  const accountFilter = sp.account ?? null;

  if (listProfiles().length === 0) {
    return (
      <div className="mx-auto max-w-xl px-8 py-16">
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-6">
          <div className="text-xs uppercase tracking-wider text-sky-300">
            Bem-vindo
          </div>
          <h1 className="mt-2 text-xl font-semibold text-neutral-100">
            Nenhum perfil configurado ainda
          </h1>
          <p className="mt-3 text-sm text-neutral-300">
            Use a engrenagem ao lado do label{" "}
            <span className="text-neutral-100">PERFIL</span> na sidebar para criar seu primeiro
            perfil. Você vai precisar de um <span className="text-neutral-100">Access Token</span>{" "}
            da Graph API da Meta.
          </p>
          <p className="mt-3 text-xs text-neutral-500">
            Gera o token em{" "}
            <a
              href="https://developers.facebook.com/tools/explorer/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:underline"
            >
              developers.facebook.com/tools/explorer
            </a>{" "}
            com as permissões <code className="rounded bg-neutral-900 px-1">ads_read</code>,{" "}
            <code className="rounded bg-neutral-900 px-1">business_management</code> e{" "}
            <code className="rounded bg-neutral-900 px-1">read_insights</code>.
          </p>
        </div>
      </div>
    );
  }

  const { profile, token } = await getActiveToken();

  if (!token) {
    return <TokenMissing profile={profile} />;
  }

  let dashboard: Awaited<ReturnType<typeof loadDashboard>> | null = null;
  let tickerData: TickerData = { losers: [], winners: [] };
  let error: string | null = null;
  try {
    dashboard = await loadDashboard(token, accountFilter ?? undefined);
    tickerData = await computeTicker(dashboard.accounts, token);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  if (error || !dashboard) {
    return (
      <div className="px-8 py-10">
        <h1 className="text-xl font-semibold text-neutral-100">Erro ao carregar dados</h1>
        <p className="mt-3 text-sm text-rose-300">{error}</p>
        <p className="mt-4 text-xs text-neutral-500">
          Verifique se o token de <span className="text-neutral-300">{profile.name}</span>
          {" "}em{" "}
          <code className="rounded bg-neutral-900 px-1 py-0.5">META_TOKEN_UNIVERSAL</code> está válido.
        </p>
      </div>
    );
  }

  const isFiltered = accountFilter !== null;
  const selectedAccountName = isFiltered
    ? dashboard.allAccounts.find((a) => a.id === accountFilter)?.name ?? null
    : null;

  return (
    <div>
      <Ticker losers={tickerData.losers} winners={tickerData.winners} />

      <div className="px-8 py-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-100">
              Painel — {profile.name}
              {selectedAccountName && (
                <span className="ml-2 text-base font-normal text-neutral-400">
                  · {selectedAccountName}
                </span>
              )}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-500">
              <Tooltip
                side="bottom"
                content={
                  <>
                    {isFiltered ? (
                      <>Visualizando apenas a conta selecionada. Use o seletor ao lado para voltar
                      a ver todas.</>
                    ) : (
                      <>
                        Número de contas com status <span className="text-neutral-100">ativo</span>{" "}
                        no perfil. A janela de análise são os <span className="text-neutral-100">3
                        últimos dias completos</span>, sem incluir hoje (que é parcial).
                      </>
                    )}
                  </>
                }
              >
                <span>
                  {isFiltered
                    ? "1 conta · janela: últimos 3 dias"
                    : `${dashboard.allAccounts.length} contas ativas · janela: últimos 3 dias`}
                </span>
              </Tooltip>
              <AccountSelector
                accounts={dashboard.allAccounts.map((a) => ({ id: a.id, name: a.name }))}
                selected={accountFilter}
              />
            </div>
          </div>
        </header>

        <MetricsGrid metrics={dashboard.metrics} />

        <section className="mt-10">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-neutral-400">
            {isFiltered
              ? "Detalhe da conta"
              : `Contas com gasto nos últimos 3 dias (${dashboard.cards.length})`}
          </h2>
          {dashboard.cards.length === 0 ? (
            <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-8 text-center text-sm text-neutral-500">
              {isFiltered
                ? "Esta conta não teve gasto registrado nos últimos 3 dias."
                : "Nenhuma conta teve gasto registrado nos últimos 3 dias."}
            </div>
          ) : (
            <div className={`grid grid-cols-1 gap-4 ${isFiltered ? "" : "xl:grid-cols-2"}`}>
              {dashboard.cards.map((c) => (
                <AccountCard key={c.account.id} summary={c} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
