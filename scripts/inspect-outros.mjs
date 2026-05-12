// Lista contas + campanhas que ficaram na categoria OUTROS no relatório
// de 04-10/05/2026 (Captação de parceiros e DR. PAULO MORAES).
import { readFileSync } from "node:fs";

const TOKEN = readFileSync(".env.local", "utf8")
  .match(/META_TOKEN_UNIVERSAL=(.+)/)[1]
  .trim();
const V = "v21.0";

async function gj(path, params = {}) {
  const url = new URL(`https://graph.facebook.com/${V}/${path.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", TOKEN);
  const r = await fetch(url.toString());
  const j = await r.json();
  if (j.error) throw new Error(`${path}: ${j.error.message}`);
  return j;
}

async function pageAll(path, params = {}) {
  const out = [];
  let url = new URL(`https://graph.facebook.com/${V}/${path.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", TOKEN);
  let next = url.toString();
  while (next) {
    const r = await fetch(next);
    const j = await r.json();
    if (j.error) throw new Error(`${path}: ${j.error.message}`);
    out.push(...(j.data ?? []));
    next = j.paging?.next ?? null;
  }
  return out;
}

const accounts = await pageAll("me/adaccounts", { fields: "id,name", limit: "200" });

// Procura por nome
const targets = accounts.filter(
  (a) =>
    /captação\s+de\s+parceiros/i.test(a.name) ||
    /captacao\s+de\s+parceiros/i.test(a.name) ||
    /paulo\s+moraes/i.test(a.name) ||
    /investbens/i.test(a.name) ||
    /04\s+certicon\s+-\s+0044/i.test(a.name) ||
    /mv\s+soluç/i.test(a.name),
);

console.log("Contas alvo encontradas:");
for (const a of targets) console.log(`  ${a.name} → ${a.id}`);
console.log("");

const SINCE = "2026-05-04";
const UNTIL = "2026-05-10";

for (const acc of targets) {
  console.log(`\n=== ${acc.name} (${acc.id}) — ${SINCE} a ${UNTIL} ===`);
  const rows = await pageAll(`${acc.id}/insights`, {
    level: "campaign",
    fields: "campaign_id,campaign_name,spend,actions",
    time_range: JSON.stringify({ since: SINCE, until: UNTIL }),
    limit: "500",
  });
  rows.sort((a, b) => Number(b.spend || 0) - Number(a.spend || 0));
  for (const c of rows) {
    const spend = Number(c.spend || 0);
    if (spend < 1) continue;
    const actMap = Object.fromEntries((c.actions || []).map((a) => [a.action_type, Number(a.value || 0)]));
    const leads =
      actMap["onsite_conversion.lead_grouped"] ??
      actMap["onsite_conversion.messaging_conversation_started_7d"] ??
      actMap["offsite_conversion.fb_pixel_lead"] ??
      0;
    console.log(`  R$${spend.toFixed(2).padStart(8)} | ${leads.toString().padStart(4)} leads | ${c.campaign_name}`);
  }
}
