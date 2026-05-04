import { readFileSync, writeFileSync } from "node:fs";

const TOKEN = readFileSync(".env.local", "utf8").match(/META_ACCESS_TOKEN=(.+)/)[1].trim();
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
const fmt = (c) => (Number(c) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const ativas = accounts.filter((a) => a.account_status === 1).sort((a, b) => Number(b.amount_spent) - Number(a.amount_spent));
const inativas = accounts.filter((a) => a.account_status !== 1).sort((a, b) => a.account_status - b.account_status);

let md = `# Acessos Meta Ads — ${new Date().toLocaleDateString("pt-BR")}\n\n`;
md += `- **Contas de anúncio:** ${accounts.length} (${ativas.length} ativas)\n`;
md += `- **Portfólios empresariais (BMs):** ${businesses.length}\n\n`;

md += `## Contas Ativas (${ativas.length})\n\n`;
md += `| # | Nome | ID | Business | Investido |\n|---|---|---|---|--:|\n`;
ativas.forEach((a, i) => {
  md += `| ${i + 1} | ${a.name} | \`${a.id}\` | ${a.business_name || "—"} | ${fmt(a.amount_spent)} |\n`;
});

md += `\n## Contas Inativas (${inativas.length})\n\n`;
md += `| Nome | ID | Status | Business |\n|---|---|---|---|\n`;
inativas.forEach((a) => {
  md += `| ${a.name} | \`${a.id}\` | ${STATUS[a.account_status] || a.account_status} | ${a.business_name || "—"} |\n`;
});

md += `\n## Portfólios Empresariais — BMs (${businesses.length})\n\n`;
md += `| # | Nome | ID | Verificação |\n|---|---|---|---|\n`;
businesses
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
  .forEach((b, i) => {
    md += `| ${i + 1} | ${b.name} | \`${b.id}\` | ${b.verification_status} |\n`;
  });

writeFileSync("acessos-meta.md", md);
console.log(`✓ Relatório salvo em acessos-meta.md (${md.length} caracteres)`);
