const GRAPH = `https://graph.facebook.com/${process.env.META_GRAPH_VERSION ?? "v21.0"}`;

function token() {
  const t = process.env.META_ACCESS_TOKEN;
  if (!t) throw new Error("META_ACCESS_TOKEN ausente em .env.local");
  return t;
}

async function graph<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${GRAPH}/${path.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token());

  const res = await fetch(url.toString(), { next: { revalidate: 60 } });
  const json = await res.json();
  if (!res.ok || json.error) {
    const msg = json.error?.message ?? res.statusText;
    throw new Error(`Meta Graph API: ${msg}`);
  }
  return json as T;
}

export type AdAccount = {
  id: string;
  name: string;
  account_status: number;
  currency: string;
  business_name?: string;
  amount_spent: string;
};

export type Insight = {
  spend?: string;
  impressions?: string;
  clicks?: string;
  ctr?: string;
  cpc?: string;
  cpm?: string;
  reach?: string;
  date_start?: string;
  date_stop?: string;
};

export type Campaign = {
  id: string;
  name: string;
  status: string;
  objective?: string;
  effective_status?: string;
  daily_budget?: string;
  lifetime_budget?: string;
};

export const ACCOUNT_STATUS_LABEL: Record<number, string> = {
  1: "Ativa",
  2: "Desativada",
  3: "Sem método de pagamento",
  7: "Pendente de revisão",
  8: "Em análise",
  9: "Em revisão de risco",
  100: "Pendente de fechamento",
  101: "Fechada",
  201: "Falha de pagamento",
  202: "Conta suspensa",
};

export async function listAdAccounts() {
  const data = await graph<{ data: AdAccount[] }>("me/adaccounts", {
    fields: "id,name,account_status,currency,business_name,amount_spent",
    limit: "100",
  });
  return data.data;
}

export async function getAccountInsights(accountId: string, datePreset = "last_30d") {
  const data = await graph<{ data: Insight[] }>(`${accountId}/insights`, {
    fields: "spend,impressions,clicks,ctr,cpc,cpm,reach",
    date_preset: datePreset,
  });
  return data.data[0] ?? null;
}

export async function listCampaigns(accountId: string) {
  const data = await graph<{ data: Campaign[] }>(`${accountId}/campaigns`, {
    fields: "id,name,status,objective,effective_status,daily_budget,lifetime_budget",
    limit: "100",
  });
  return data.data;
}

export async function getMe() {
  return graph<{ id: string; name: string }>("me", { fields: "id,name" });
}
