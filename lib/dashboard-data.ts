import {
  type AdAccount,
  type CampaignInsight,
  customConversionsFromActions,
  getAccountInsightsRange,
  getCampaignInsightsRange,
  getTopAdByLeads,
  leadsFromActions,
  listAdAccounts,
} from "./meta-ads";
import { getRanges } from "./ticker";

export type CampaignRow = {
  campaignId: string;
  campaignName: string;
  spend: number;
  leads: number;
  prevLeads: number;
  leadsDelta: number;
  ctr: number;
  cpl: number;
  isCustomConversion: boolean;
  customConv: number;
  connectRate: number;
  topAdId?: string;
  topAdName?: string;
};

export type AccountSummary = {
  account: AdAccount;
  topCampaigns: CampaignRow[];
};

export type ProfileMetrics = {
  spend: number;
  leads: number;
  ctr: number;
  cpc: number;
  spendDelta: number;
  leadsDelta: number;
  ctrDelta: number;
  cpcDelta: number;
};

export type DashboardData = {
  accounts: AdAccount[];
  allAccounts: AdAccount[];
  metrics: ProfileMetrics;
  cards: AccountSummary[];
};

function pct(curr: number, prev: number): number {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return ((curr - prev) / prev) * 100;
}

function isCustomConversionCampaign(insight: CampaignInsight): boolean {
  if (!insight.actions) return false;
  return insight.actions.some((a) => a.action_type.startsWith("offsite_conversion.custom."));
}

async function buildAccountSummary(
  account: AdAccount,
  token: string,
  curr: { since: string; until: string },
  prev: { since: string; until: string },
): Promise<AccountSummary> {
  const [currCamps, prevCamps] = await Promise.all([
    getCampaignInsightsRange(account.id, token, curr.since, curr.until).catch(() => []),
    getCampaignInsightsRange(account.id, token, prev.since, prev.until).catch(() => []),
  ]);

  const prevByCamp = new Map(prevCamps.map((c) => [c.campaign_id, c]));

  const rows = currCamps.map<CampaignRow>((c) => {
    const spend = Number(c.spend ?? 0);
    const leads = leadsFromActions(c.actions);
    const ctr = Number(c.ctr ?? 0);
    const clicks = Number(c.clicks ?? 0);
    const cpl = leads > 0 ? spend / leads : 0;
    const customConv = customConversionsFromActions(c.actions);
    const isCustomConv = isCustomConversionCampaign(c);
    const connectRate = clicks > 0 ? (customConv / clicks) * 100 : 0;
    const prevC = prevByCamp.get(c.campaign_id);
    const prevLeads = prevC ? leadsFromActions(prevC.actions) : 0;
    return {
      campaignId: c.campaign_id,
      campaignName: c.campaign_name,
      spend,
      leads,
      prevLeads,
      leadsDelta: pct(leads, prevLeads),
      ctr,
      cpl,
      isCustomConversion: isCustomConv,
      customConv,
      connectRate,
      topAdId: undefined,
      topAdName: undefined,
    };
  });

  const top3 = rows
    .filter((r) => r.leads > 0 || r.spend > 0)
    .sort((a, b) => b.leads - a.leads || b.spend - a.spend)
    .slice(0, 3);

  await Promise.all(
    top3.map(async (row) => {
      try {
        const ad = await getTopAdByLeads(account.id, token, row.campaignId, curr.since, curr.until);
        if (ad) {
          row.topAdId = ad.ad_id;
          row.topAdName = ad.ad_name;
        }
      } catch {
        /* ignore */
      }
    }),
  );

  return { account, topCampaigns: top3 };
}

export async function loadDashboard(
  token: string,
  filterAccountId?: string,
): Promise<DashboardData> {
  const accounts = await listAdAccounts(token);
  const allActive = accounts.filter((a) => a.account_status === 1);
  const active = filterAccountId
    ? allActive.filter((a) => a.id === filterAccountId)
    : allActive;
  const { curr, prev } = getRanges();

  const accountInsights = await Promise.all(
    active.map(async (a) => {
      const [c, p] = await Promise.all([
        getAccountInsightsRange(a.id, token, curr.since, curr.until).catch(() => null),
        getAccountInsightsRange(a.id, token, prev.since, prev.until).catch(() => null),
      ]);
      return { a, c, p };
    }),
  );

  let cSpend = 0;
  let pSpend = 0;
  let cLeads = 0;
  let pLeads = 0;
  let cClicks = 0;
  let pClicks = 0;
  let cImpr = 0;
  let pImpr = 0;
  for (const { c, p } of accountInsights) {
    if (c) {
      cSpend += Number(c.spend ?? 0);
      cClicks += Number(c.clicks ?? 0);
      cImpr += Number(c.impressions ?? 0);
      cLeads += leadsFromActions(c.actions);
    }
    if (p) {
      pSpend += Number(p.spend ?? 0);
      pClicks += Number(p.clicks ?? 0);
      pImpr += Number(p.impressions ?? 0);
      pLeads += leadsFromActions(p.actions);
    }
  }
  const cCtr = cImpr > 0 ? (cClicks / cImpr) * 100 : 0;
  const pCtr = pImpr > 0 ? (pClicks / pImpr) * 100 : 0;
  const cCpc = cClicks > 0 ? cSpend / cClicks : 0;
  const pCpc = pClicks > 0 ? pSpend / pClicks : 0;

  const accountsWithSpend = accountInsights
    .filter(({ c }) => c && Number(c.spend ?? 0) > 0)
    .map(({ a }) => a);

  const cards = await Promise.all(
    accountsWithSpend.map((a) => buildAccountSummary(a, token, curr, prev)),
  );

  cards.sort((a, b) => {
    const aSpend = a.topCampaigns.reduce((s, c) => s + c.spend, 0);
    const bSpend = b.topCampaigns.reduce((s, c) => s + c.spend, 0);
    return bSpend - aSpend;
  });

  return {
    accounts: active,
    allAccounts: allActive,
    metrics: {
      spend: cSpend,
      leads: cLeads,
      ctr: cCtr,
      cpc: cCpc,
      spendDelta: pct(cSpend, pSpend),
      leadsDelta: pct(cLeads, pLeads),
      ctrDelta: pct(cCtr, pCtr),
      cpcDelta: pct(cCpc, pCpc),
    },
    cards,
  };
}
