import Link from "next/link";
import { ACCOUNT_STATUS_LABEL, getMe, listAdAccounts } from "@/lib/meta-ads";

function brl(centavos: string | undefined) {
  if (!centavos) return "R$ 0,00";
  const n = Number(centavos) / 100;
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function Home() {
  const [me, accounts] = await Promise.all([getMe(), listAdAccounts()]);
  const ativas = accounts.filter((a) => a.account_status === 1).length;
  const total = accounts.reduce((acc, a) => acc + Number(a.amount_spent || 0), 0);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-10 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Diretor de Projetos</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Conectado como <span className="text-neutral-200">{me.name}</span> · ID {me.id}
          </p>
        </div>
        <div className="text-right text-sm text-neutral-400">
          <div>Meta Graph API · {process.env.META_GRAPH_VERSION ?? "v21.0"}</div>
          <div className="mt-1 inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-400" />
            Token ativo
          </div>
        </div>
      </header>

      <section className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card label="Contas de anúncio" value={accounts.length.toString()} />
        <Card label="Contas ativas" value={ativas.toString()} />
        <Card label="Investimento histórico" value={brl(String(total))} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">Contas de anúncio</h2>
        <div className="overflow-hidden rounded-lg border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-left text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Business</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Investido</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {accounts.map((a) => (
                <tr key={a.id} className="hover:bg-neutral-900/50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{a.name}</div>
                    <div className="text-xs text-neutral-500">{a.id}</div>
                  </td>
                  <td className="px-4 py-3 text-neutral-300">{a.business_name || "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.account_status} />
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {brl(a.amount_spent)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/contas/${a.id}`}
                      className="text-sky-400 hover:text-sky-300"
                    >
                      Abrir →
                    </Link>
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

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-5">
      <div className="text-xs uppercase tracking-wider text-neutral-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: number }) {
  const label = ACCOUNT_STATUS_LABEL[status] ?? `Status ${status}`;
  const tone =
    status === 1
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
      : status === 2 || status === 3
        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
        : "bg-rose-500/15 text-rose-300 border-rose-500/30";
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${tone}`}>
      {label}
    </span>
  );
}
