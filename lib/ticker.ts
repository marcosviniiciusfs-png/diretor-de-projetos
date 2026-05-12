import {
  type AdAccount,
  type Insight,
  getAccountInsightsRange,
  leadsFromActions,
} from "./meta-ads";

export type MetricDelta = {
  curr: number;
  prev: number;
  delta: number;
};

export type TickerEntry = {
  accountId: string;
  accountName: string;
  leads: MetricDelta;
  cpl: MetricDelta;
};

export type TickerData = {
  losers: TickerEntry[];
  winners: TickerEntry[];
};

function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function getRanges(today = new Date()) {
  const base = new Date(today);
  base.setHours(0, 0, 0, 0);
  const yesterday = new Date(base);
  yesterday.setDate(base.getDate() - 1);

  const currUntil = yesterday;
  const currSince = new Date(yesterday);
  currSince.setDate(yesterday.getDate() - 2);

  const prevUntil = new Date(currSince);
  prevUntil.setDate(currSince.getDate() - 1);
  const prevSince = new Date(prevUntil);
  prevSince.setDate(prevUntil.getDate() - 2);

  return {
    curr: { since: toIso(currSince), until: toIso(currUntil) },
    prev: { since: toIso(prevSince), until: toIso(prevUntil) },
  };
}

function metrics(insight: Insight | null) {
  if (!insight) return { spend: 0, leads: 0, cpl: 0 };
  const spend = Number(insight.spend ?? 0);
  const leads = leadsFromActions(insight.actions);
  const cpl = leads > 0 ? spend / leads : 0;
  return { spend, leads, cpl };
}

function pct(curr: number, prev: number): number {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return ((curr - prev) / prev) * 100;
}

const MIN_SPEND_PER_PERIOD = 30;

const LEADS_UP = 20;
const LEADS_DOWN = -15;
const CPL_UP = 25;
const CPL_DOWN = -20;

function classify(dLeads: number, dCpl: number): "winner" | "loser" | null {
  const goodLeads = dLeads >= LEADS_UP;
  const badLeads = dLeads <= LEADS_DOWN;
  const goodCpl = dCpl <= CPL_DOWN;
  const badCpl = dCpl >= CPL_UP;

  const goodSignals = (goodLeads ? 1 : 0) + (goodCpl ? 1 : 0);
  const badSignals = (badLeads ? 1 : 0) + (badCpl ? 1 : 0);

  if (goodSignals === 0 && badSignals === 0) return null;
  if (goodSignals > badSignals) return "winner";
  if (badSignals > goodSignals) return "loser";

  const goodMagnitude = (goodLeads ? Math.abs(dLeads) : 0) + (goodCpl ? Math.abs(dCpl) : 0);
  const badMagnitude = (badLeads ? Math.abs(dLeads) : 0) + (badCpl ? Math.abs(dCpl) : 0);
  return goodMagnitude >= badMagnitude ? "winner" : "loser";
}

export async function computeTicker(
  accounts: AdAccount[],
  token: string,
): Promise<TickerData> {
  const { curr, prev } = getRanges();
  const losers: TickerEntry[] = [];
  const winners: TickerEntry[] = [];

  await Promise.all(
    accounts.map(async (acc) => {
      try {
        const [c, p] = await Promise.all([
          getAccountInsightsRange(acc.id, token, curr.since, curr.until),
          getAccountInsightsRange(acc.id, token, prev.since, prev.until),
        ]);
        const cm = metrics(c);
        const pm = metrics(p);

        if (cm.spend < MIN_SPEND_PER_PERIOD && pm.spend < MIN_SPEND_PER_PERIOD) return;

        const dLeads = pct(cm.leads, pm.leads);
        const dCpl = pct(cm.cpl, pm.cpl);
        const bucket = classify(dLeads, dCpl);
        if (!bucket) return;

        const entry: TickerEntry = {
          accountId: acc.id,
          accountName: acc.name,
          leads: { curr: cm.leads, prev: pm.leads, delta: dLeads },
          cpl: { curr: cm.cpl, prev: pm.cpl, delta: dCpl },
        };

        if (bucket === "winner") winners.push(entry);
        else losers.push(entry);
      } catch {
        // skip accounts that error out
      }
    }),
  );

  const score = (e: TickerEntry) => Math.max(Math.abs(e.leads.delta), Math.abs(e.cpl.delta));
  losers.sort((a, b) => score(b) - score(a));
  winners.sort((a, b) => score(b) - score(a));
  return { losers, winners };
}
