const TOKEN = process.env.META_ACCESS_TOKEN || (await import("node:fs")).readFileSync(".env.local", "utf8").match(/META_ACCESS_TOKEN=(.+)/)[1].trim();
const V = "v21.0";

async function pageAll(path, fields) {
  let url = `https://graph.facebook.com/${V}/${path}?fields=${fields}&limit=200&access_token=${TOKEN}`;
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

const accounts = await pageAll("me/adaccounts", "id,name,account_status,currency,business_name,amount_spent");
const businesses = await pageAll("me/businesses", "id,name,verification_status");

const STATUS = { 1: "Ativa", 2: "Desativada", 3: "Sem pagamento", 7: "Pendente revisão", 101: "Fechada" };
const fmt = (centavos) => (Number(centavos) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const byStatus = {};
let totalCentavos = 0;
for (const a of accounts) {
  byStatus[a.account_status] = (byStatus[a.account_status] || 0) + 1;
  totalCentavos += Number(a.amount_spent || 0);
}

const byBusiness = {};
for (const a of accounts) {
  const k = a.business_name || "(sem business)";
  if (!byBusiness[k]) byBusiness[k] = { contas: 0, gasto: 0 };
  byBusiness[k].contas++;
  byBusiness[k].gasto += Number(a.amount_spent || 0);
}

console.log("=== RESUMO GERAL ===");
console.log(`Contas de anúncio: ${accounts.length}`);
console.log(`Portfólios empresariais: ${businesses.length}`);
console.log(`Investimento histórico total: ${fmt(totalCentavos)}`);
console.log("\n=== POR STATUS ===");
for (const [k, v] of Object.entries(byStatus)) console.log(`  ${STATUS[k] || `Status ${k}`}: ${v}`);

console.log("\n=== TOP 15 CLIENTES (BUSINESS NAME) POR INVESTIMENTO ===");
const top = Object.entries(byBusiness).sort((a, b) => b[1].gasto - a[1].gasto).slice(0, 15);
for (const [name, v] of top) console.log(`  ${name.padEnd(55)} | contas: ${String(v.contas).padStart(2)} | ${fmt(v.gasto)}`);
