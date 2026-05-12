const GRAPH = `https://graph.facebook.com/${process.env.META_GRAPH_VERSION ?? "v21.0"}`;

async function graph<T>(path: string, token: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${GRAPH}/${path.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);

  const res = await fetch(url.toString(), { next: { revalidate: 60 } });
  const json = await res.json();
  if (!res.ok || json.error) {
    const msg = json.error?.message ?? res.statusText;
    throw new Error(`Meta Graph API: ${msg}`);
  }
  return json as T;
}

async function pageAll<T>(path: string, token: string, params: Record<string, string> = {}): Promise<T[]> {
  const url = new URL(`${GRAPH}/${path.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);

  const out: T[] = [];
  let next: string | null = url.toString();
  while (next) {
    const res = await fetch(next, { next: { revalidate: 60 } });
    const json = await res.json();
    if (!res.ok || json.error) {
      const msg = json.error?.message ?? res.statusText;
      throw new Error(`Meta Graph API: ${msg}`);
    }
    out.push(...(json.data ?? []));
    next = json.paging?.next ?? null;
  }
  return out;
}

export type AdAccount = {
  id: string;
  name: string;
  account_status: number;
  currency: string;
  business_name?: string;
  amount_spent: string;
};

export type ActionValue = { action_type: string; value: string };

export type Insight = {
  spend?: string;
  impressions?: string;
  clicks?: string;
  ctr?: string;
  cpc?: string;
  cpm?: string;
  reach?: string;
  actions?: ActionValue[];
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

export type CampaignInsight = {
  campaign_id: string;
  campaign_name: string;
  spend?: string;
  impressions?: string;
  clicks?: string;
  ctr?: string;
  actions?: ActionValue[];
  conversions?: ActionValue[];
};

export type TopAd = {
  ad_id: string;
  ad_name: string;
  spend: string;
  leads: number;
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

export function leadsFromActions(actions: ActionValue[] = []): number {
  const map = Object.fromEntries(actions.map((a) => [a.action_type, Number(a.value || 0)]));
  return (
    map["onsite_conversion.lead_grouped"] ??
    map["lead"] ??
    map["onsite_conversion.lead"] ??
    map["offsite_conversion.fb_pixel_lead"] ??
    0
  );
}

export type LeadKind = "whatsapp" | "form" | "pixel" | "engagement";

/**
 * Conta leads agrupados por origem a partir do array `actions` da Graph API.
 *
 * - whatsapp: conversas iniciadas por mensagem (Click-to-WhatsApp / Messenger).
 * - form:     Formulário da Meta (Lead Ads / Instant Form).
 * - pixel:    Conversões Personalizadas — soma `offsite_conversion.custom.*`,
 *             `offsite_conversion.fb_pixel_custom` e `offsite_conversion.fb_pixel_lead`.
 */
export function leadCounts(actions: ActionValue[] = []) {
  const map: Record<string, number> = {};
  for (const a of actions) map[a.action_type] = Number(a.value || 0);

  const whatsapp =
    (map["onsite_conversion.messaging_conversation_started_7d"] ?? 0) +
    (map["onsite_conversion.messaging_first_reply"] ?? 0);

  const form =
    (map["onsite_conversion.lead_grouped"] ?? 0) ||
    (map["onsite_conversion.lead"] ?? 0) ||
    (map["lead"] ?? 0);

  let pixel = 0;
  for (const [k, v] of Object.entries(map)) {
    if (
      k === "offsite_conversion.fb_pixel_lead" ||
      k === "offsite_conversion.fb_pixel_custom" ||
      k.startsWith("offsite_conversion.custom.")
    ) {
      pixel += v;
    }
  }

  return { whatsapp, form, pixel };
}

export function leadsByKind(actions: ActionValue[] = [], kind: LeadKind): number {
  if (kind === "engagement") return 0;
  const c = leadCounts(actions);
  if (kind === "whatsapp") return c.whatsapp;
  if (kind === "form") return c.form;
  return c.pixel;
}

export function customConversionsFromActions(actions: ActionValue[] = []): number {
  const map = Object.fromEntries(actions.map((a) => [a.action_type, Number(a.value || 0)]));
  let total = 0;
  for (const k of Object.keys(map)) {
    if (k.startsWith("offsite_conversion.custom.")) total += map[k];
  }
  return total;
}

export async function listAdAccounts(token: string) {
  return pageAll<AdAccount>("me/adaccounts", token, {
    fields: "id,name,account_status,currency,business_name,amount_spent",
    limit: "100",
  });
}

export async function getAccountInsights(accountId: string, token: string, datePreset = "last_30d") {
  const data = await graph<{ data: Insight[] }>(`${accountId}/insights`, token, {
    fields: "spend,impressions,clicks,ctr,cpc,cpm,reach,actions",
    date_preset: datePreset,
  });
  return data.data[0] ?? null;
}

export async function getAccountInsightsRange(
  accountId: string,
  token: string,
  since: string,
  until: string,
) {
  const data = await graph<{ data: Insight[] }>(`${accountId}/insights`, token, {
    fields: "spend,impressions,clicks,ctr,cpc,cpm,reach,actions",
    time_range: JSON.stringify({ since, until }),
  });
  return data.data[0] ?? null;
}

export async function getAccountDailySpend(
  accountId: string,
  token: string,
  since: string,
  until: string,
): Promise<{ date: string; spend: number }[]> {
  const data = await graph<{ data: { date_start: string; spend?: string }[] }>(
    `${accountId}/insights`,
    token,
    {
      fields: "spend",
      time_range: JSON.stringify({ since, until }),
      time_increment: "1",
    },
  );
  return (data.data ?? []).map((d) => ({
    date: d.date_start,
    spend: Number(d.spend ?? 0),
  }));
}

export async function listCampaigns(accountId: string, token: string) {
  return pageAll<Campaign>(`${accountId}/campaigns`, token, {
    fields: "id,name,status,objective,effective_status,daily_budget,lifetime_budget",
    limit: "100",
  });
}

export async function getCampaignInsightsRange(
  accountId: string,
  token: string,
  since: string,
  until: string,
) {
  return pageAll<CampaignInsight>(`${accountId}/insights`, token, {
    level: "campaign",
    fields: "campaign_id,campaign_name,spend,impressions,clicks,ctr,actions,conversions",
    time_range: JSON.stringify({ since, until }),
    use_unified_attribution_setting: "true",
    limit: "500",
  });
}

export async function getTopAdByLeads(
  accountId: string,
  token: string,
  campaignId: string,
  since: string,
  until: string,
): Promise<TopAd | null> {
  const ads = await pageAll<{
    ad_id: string;
    ad_name: string;
    spend?: string;
    actions?: ActionValue[];
  }>(`${accountId}/insights`, token, {
    level: "ad",
    fields: "ad_id,ad_name,spend,actions",
    filtering: JSON.stringify([{ field: "campaign.id", operator: "EQUAL", value: campaignId }]),
    time_range: JSON.stringify({ since, until }),
    limit: "500",
  });
  const sorted = ads
    .map((a) => ({
      ad_id: a.ad_id,
      ad_name: a.ad_name,
      spend: a.spend ?? "0",
      leads: leadsFromActions(a.actions),
    }))
    .filter((a) => a.leads > 0)
    .sort((a, b) => b.leads - a.leads);
  return sorted[0] ?? null;
}

export async function getMe(token: string) {
  return graph<{ id: string; name: string }>("me", token, { fields: "id,name" });
}
