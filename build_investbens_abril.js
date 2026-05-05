const fs = require('fs');
const path = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/';
const insightsPath = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/c365db6d-c587-4b5e-b05b-e6b651d36ccd/tool-results/mcp-meta-ads-get_insights-1777915352156.txt';

const wrap = JSON.parse(fs.readFileSync(insightsPath, 'utf8'));
const inner = JSON.parse(wrap.result);
const ads = inner.data;

function categorize(name) {
  const u = name.toUpperCase();
  if (u.includes('CLIENTE CONTEMPLADO')) return 'CLIENTE CONTEMPLADO';
  if (u.includes('CAMINH')) return 'CAMINHÃO';
  if (u.includes('MOTO')) return 'MOTO';
  if (u.includes('VAGA')) return 'VAGA DE EMPREGO';
  if (u.includes('VEICULO') || u.includes('CARRO')) return 'CARRO';
  if (u.includes('IMOVEL') || u.includes('IMÓVEL')) return 'IMÓVEL';
  return 'OUTROS';
}

function tipoFromActions(campaignName, actions) {
  const u = (campaignName || '').toUpperCase();
  if (u.includes('CLIENTE CONTEMPLADO')) return 'ENGAJAMENTO';
  if (u.includes('WHATSAPP')) return 'WHATSAPP';
  if (u.includes('FORMULARIO') || u.includes('FORMULÁRIO')) return 'FORMULÁRIO';
  if (u.includes('SIMULADOR') || u.includes('SIMULEAD')) return 'CONVERSÃO PERSONALIZADA';
  // Inferir pela presença de actions
  const has = (t) => actions.find(a => a.action_type === t);
  if (has('onsite_conversion.lead_grouped')) return 'FORMULÁRIO';
  if (has('onsite_conversion.messaging_conversation_started_7d')) return 'WHATSAPP';
  if (has('offsite_conversion.fb_pixel_lead')) return 'CONVERSÃO PERSONALIZADA';
  return 'OUTROS';
}

function leadsFromActions(tipo, actions) {
  const get = (t) => {
    const a = actions.find(x => x.action_type === t);
    return a ? parseFloat(a.value) : 0;
  };
  if (tipo === 'FORMULÁRIO') return get('onsite_conversion.lead_grouped') || get('lead');
  if (tipo === 'WHATSAPP') return get('onsite_conversion.messaging_conversation_started_7d');
  if (tipo === 'CONVERSÃO PERSONALIZADA') {
    return get('offsite_conversion.fb_pixel_lead')
        || get('offsite_conversion.fb_pixel_custom')
        || get('lead');
  }
  return 0;
}

const fmtBRL = (n) => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const groups = {};
let totalSpend = 0;

ads.forEach(r => {
  const spend = parseFloat(r.spend || 0);
  totalSpend += spend;
  const cat = categorize(r.campaign_name);
  const tipo = tipoFromActions(r.campaign_name, r.actions || []);
  const leads = leadsFromActions(tipo, r.actions || []);
  const key = `${cat}|${tipo}`;
  if (!groups[key]) groups[key] = { cat, tipo, leads: 0, spendWithLeads: 0, spendAll: 0, ads: [] };
  groups[key].leads += leads;
  groups[key].spendAll += spend;
  if (leads > 0) groups[key].spendWithLeads += spend;
  groups[key].ads.push({ name: r.ad_name, campaign: r.campaign_name, spend, leads });
});

const ord = ['IMÓVEL', 'CARRO', 'CAMINHÃO', 'MOTO', 'VAGA DE EMPREGO', 'CONSULTA', 'CLIENTE CONTEMPLADO', 'OUTROS'];
const ordTipo = ['FORMULÁRIO', 'WHATSAPP', 'CONVERSÃO PERSONALIZADA', 'ENGAJAMENTO', 'OUTROS'];
const ordered = Object.values(groups).sort((a, b) => {
  const ai = ord.indexOf(a.cat); const bi = ord.indexOf(b.cat);
  if (ai !== bi) return ai - bi;
  const ti = ordTipo.indexOf(a.tipo); const tj = ordTipo.indexOf(b.tipo);
  if (ti !== tj) return ti - tj;
  return b.leads - a.leads;
});

// Texto do relatório
const lines = [
  'Relatório Meta Ads',
  'Período: 01/04/2026 a 30/04/2026',
  '',
  '---',
  '',
  'CA - Investbens - 01/04/2026 a 30/04/2026',
  '',
];

ordered.forEach(g => {
  const cpl = g.leads > 0 ? fmtBRL(g.spendWithLeads / g.leads) : '—';
  lines.push(`${g.cat} - ${g.tipo}`);
  lines.push(`LEADS: ${g.leads}`);
  lines.push(`Custo por lead: ${cpl}`);
  lines.push('');
});

lines.push(`Valor gasto total: ${fmtBRL(totalSpend)}`);
lines.push('');
lines.push('---');

const fullText = lines.join('\n');

console.log(fullText);
console.log('\n\nTotal verificado:', fmtBRL(totalSpend));

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Meta Ads — Investbens — Abril 2026</title>
<style>
@page { size: A4; margin: 20mm; }
body {
  font-family: Arial, sans-serif;
  font-size: 12pt;
  line-height: 1.5;
  color: #000000;
  margin: 0;
  padding: 0;
  background: #ffffff;
}
pre {
  font-family: Arial, sans-serif;
  font-size: 12pt;
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 0;
  padding: 0;
}
</style>
</head>
<body>
<pre>${fullText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
</body>
</html>`;

const htmlPath = path + 'relatorio_investbens_abril_2026.html';
fs.writeFileSync(htmlPath, html);
console.log('\nHTML salvo:', htmlPath);
