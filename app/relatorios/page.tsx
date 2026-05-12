import { getActiveToken } from "@/lib/profiles";
import { listAdAccounts } from "@/lib/meta-ads";
import { TokenMissing } from "@/app/components/TokenMissing";
import { ReportsForm } from "./ReportsForm";

export const dynamic = "force-dynamic";

export default async function RelatoriosPage() {
  const { profile, token } = await getActiveToken();
  if (!token) return <TokenMissing profile={profile} />;

  let accounts;
  let error: string | null = null;
  try {
    const all = await listAdAccounts(token);
    accounts = all.filter((a) => a.account_status === 1);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  if (error || !accounts) {
    return (
      <div className="px-8 py-10">
        <h1 className="text-xl font-semibold text-neutral-100">Erro ao carregar contas</h1>
        <p className="mt-3 text-sm text-rose-300">{error}</p>
      </div>
    );
  }

  const today = new Date();
  const seven = new Date(today);
  seven.setDate(today.getDate() - 7);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const defaultSince = seven.toISOString().slice(0, 10);
  const defaultUntil = yesterday.toISOString().slice(0, 10);

  return (
    <div className="px-8 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-100">Relatórios</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Perfil: {profile.name} · {accounts.length} contas ativas disponíveis
        </p>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-neutral-500">
          Saída no formato canônico do skill <code className="rounded bg-neutral-900 px-1 py-0.5 text-neutral-300">/relatorio</code>:
          campanhas agrupadas por <span className="text-neutral-300">categoria</span> (IMÓVEL, CARRO, CAMINHÃO,
          MOTO, VAGA DE EMPREGO, CLIENTE CONTEMPLADO) e <span className="text-neutral-300">tipo</span> (WHATSAPP,
          FORMULÁRIO, CONVERSÃO PERSONALIZADA, ENGAJAMENTO), com{" "}
          <span className="text-neutral-300">LEADS</span>, <span className="text-neutral-300">Custo por lead</span>{" "}
          e <span className="text-neutral-300">Valor gasto total</span> por conta. Cidade só entra no título
          quando explícita no nome da campanha. Período por conta vai do <em>since</em> ao último dia com gasto ≥ R$ 1.
          PDF (Helvetica 12pt, texto puro) é o formato canônico; CSV traz uma linha por grupo.
        </p>
      </header>

      <ReportsForm
        accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
        defaultSince={defaultSince}
        defaultUntil={defaultUntil}
      />
    </div>
  );
}
