import { readFileSync } from "node:fs";

const TOKEN = readFileSync(".env.local", "utf8").match(/META_ACCESS_TOKEN=(.+)/)[1].trim();
const V = "v21.0";

// uso: node scripts/relatorio.mjs <accountId> <since YYYY-MM-DD> <until YYYY-MM-DD> [nome]
const [, , accountId, since, until, nomeArg] = process.argv;
if (!accountId || !since || !until) {
  console.error("Uso: node scripts/relatorio.mjs <act_id> <since> <until> [nome]");
  process.exit(1);
}

// Resolve nome amigável da conta se não passado
let contaNome = nomeArg;
if (!contaNome) {
  const r = await fetch(`https://graph.facebook.com/${V}/${accountId}?fields=name&access_token=${TOKEN}`);
  contaNome = (await r.json()).name || accountId;
}

// Pega insights por campanha no período
async function pageAll(url) {
  const all = [];
  while (url) {
    const r = await fetch(url);
    const j = await r.json();
    if (j.error) throw new Error(j.error.message);
    all.push(...j.data);
    url = j.paging?.next || null;
  }
  return all;
}

const fields = "campaign_id,campaign_name,spend,actions";
const tr = encodeURIComponent(JSON.stringify({ since, until }));
const url = `https://graph.facebook.com/${V}/${accountId}/insights?level=campaign&fields=${fields}&time_range=${tr}&limit=500&access_token=${TOKEN}`;
const rows = await pageAll(url);

// Meta retorna o mesmo lead em vários action_types em paralelo.
// "onsite_conversion.lead_grouped" é o que o Ads Manager exibe como "Resultados"
// em campanhas de Lead Generation. Fallback: "lead", "onsite_conversion.lead".
function leadsDe(actions = []) {
  const map = Object.fromEntries(actions.map((a) => [a.action_type, Number(a.value || 0)]));
  return (
    map["onsite_conversion.lead_grouped"] ??
    map["lead"] ??
    map["onsite_conversion.lead"] ??
    map["offsite_conversion.fb_pixel_lead"] ??
    0
  );
}

// Extrai categoria do nome: remove prefixo "NN - " e pega antes do próximo " - "
const ALIASES = {
  "VAGA DE EMPREGO": "VAGA",
  "IMÓVEIS": "IMÓVEL",
  "VEÍCULOS": "VEÍCULO",
};
function categoria(nome) {
  let n = nome.replace(/^\s*\d+\s*-\s*/, "").trim();
  n = n.split(" - ")[0].trim().toUpperCase();
  n = n.replace(/\s+—.*$/, "").trim(); // remove "— Cópia" etc
  return ALIASES[n] || n;
}

// Agrega
const cats = new Map();
let totalGasto = 0;
for (const r of rows) {
  const cat = categoria(r.campaign_name);
  const spend = Number(r.spend || 0);
  const leads = leadsDe(r.actions);
  totalGasto += spend;
  if (!cats.has(cat)) cats.set(cat, { leads: 0, gasto: 0 });
  const c = cats.get(cat);
  c.leads += leads;
  c.gasto += spend;
}

// Formata datas BR
const fmtDataBR = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} de ${["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][Number(m)-1]}`;
};
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

console.log(`${contaNome.toUpperCase()} - ${fmtDataBR(since)} ao dia ${fmtDataBR(until)}\n`);

const ordenadas = [...cats.entries()].sort((a, b) => b[1].leads - a[1].leads);
for (const [cat, v] of ordenadas) {
  if (v.leads === 0 && v.gasto === 0) continue;
  const cpl = v.leads > 0 ? v.gasto / v.leads : 0;
  console.log(cat);
  console.log(`LEADS: ${v.leads}`);
  console.log(`Custo por Leads: ${brl(cpl)}`);
  console.log("");
}

console.log(`Valor Gasto: ${brl(totalGasto)}`);
