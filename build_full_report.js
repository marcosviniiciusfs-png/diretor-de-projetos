const fs = require('fs');
const path = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/';

const data = JSON.parse(fs.readFileSync(path + 'report_data.json', 'utf8'));
const daily = JSON.parse(fs.readFileSync(path + 'daily_spend.json', 'utf8'));

// ===== Preencher os 3 placeholders =====
data.accounts['act_478905369997301'] = {
  name: 'CA - Consórcio Certicon', city: 'Poços de Caldas',
  campaigns: [
    { id: '120235615630050726', name: '02 - CAMINHÃO- CODICIONAL - 27/11/25', spend: 20.96, impressions: 1396, clicks: 27, ctr: 1.93, leads: 3, lead_type: 'form', actions: { lead_grouped: 3 }},
    { id: '120238821859060726', name: '1/0 - CAMINHÃO - SIMULADOR - 29/01', spend: 38.67, impressions: 3140, clicks: 36, ctr: 1.15, leads: 3, lead_type: 'pixel', actions: { fb_pixel_lead: 3 }},
    { id: '120240279953390726', name: '1/3 - IMÓVEL - SIMULADOR - 02/02', spend: 22.80, impressions: 3542, clicks: 127, ctr: 3.59, leads: 7, lead_type: 'pixel', actions: { fb_pixel_lead: 7 }},
    { id: '120241097127960726', name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', spend: 21.68, impressions: 2760, clicks: 76, ctr: 2.75, leads: 8, lead_type: 'form', actions: { lead_grouped: 8 }},
    { id: '120241097128010726', name: '01/1 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', spend: 26.36, impressions: 2953, clicks: 60, ctr: 2.03, leads: 6, lead_type: 'form', actions: { lead_grouped: 6 }},
    { id: '120243197197310726', name: '1/0 - CAMINHÃO - SIMULADOR - 24/04', spend: 0.80, impressions: 56, clicks: 2, ctr: 3.57, leads: 0, lead_type: 'pixel', actions: {}},
    { id: '120243279409060726', name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 25/04', spend: 0.83, impressions: 50, clicks: 0, ctr: 0, leads: 0, lead_type: 'form', actions: {}},
    { id: '120243279409080726', name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 25/04', spend: 22.45, impressions: 2400, clicks: 55, ctr: 2.29, leads: 5, lead_type: 'form', actions: { lead_grouped: 5 }},
    { id: '120243409515900726', name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 27/04', spend: 59.21, impressions: 7009, clicks: 158, ctr: 2.25, leads: 22, lead_type: 'form', actions: { lead_grouped: 22 }}
  ]
};
data.accounts['act_1466530014727381'] = {
  name: 'CA - Topázio - 3356', city: 'Brasília',
  campaigns: [
    { id: '120243970359740652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 31/02', spend: 94.42, impressions: 4064, clicks: 96, ctr: 2.36, leads: 6, lead_type: 'form', actions: { lead_grouped: 6, messaging_conversation_started_7d: 28 }},
    { id: '120244180442680652', name: '03/10 - IMOVEL - FORMULÁRIO WHATSAPP - 03/04', spend: 68.15, impressions: 2021, clicks: 101, ctr: 5.00, leads: 4, lead_type: 'form', actions: { lead_grouped: 4, messaging_conversation_started_7d: 25 }},
    { id: '120245122582260652', name: '04 - IMOVEL - FORMULÁRIO WHATSAPP - 18/04', spend: 15.92, impressions: 581, clicks: 19, ctr: 3.27, leads: 0, lead_type: 'whatsapp', actions: {}},
    { id: '120245810486800652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 27/04', spend: 94.04, impressions: 4424, clicks: 163, ctr: 3.68, leads: 9, lead_type: 'form', actions: { lead_grouped: 9, messaging_conversation_started_7d: 34 }},
    { id: '120245945276160652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP -- 29/04', spend: 26.93, impressions: 1684, clicks: 43, ctr: 2.55, leads: 2, lead_type: 'form', actions: { lead_grouped: 2, messaging_conversation_started_7d: 9 }}
  ]
};
data.accounts['act_1774021543221635'] = {
  name: 'CA - 04 Certicon - 0044', city: 'Poços de Caldas',
  campaigns: [
    { id: '120243460346260296', name: '02 - IMÓVEL 0116 - 25/04', spend: 47.41, impressions: 3872, clicks: 47, ctr: 1.21, leads: 10, lead_type: 'whatsapp', actions: { messaging_conversation_started_7d: 10 }},
    { id: '120243724554390296', name: '01 - IMÓVEL 0116 - 28/04', spend: 20.84, impressions: 1573, clicks: 14, ctr: 0.89, leads: 4, lead_type: 'whatsapp', actions: { messaging_conversation_started_7d: 4 }},
    { id: '120243724692470296', name: '01 - IMÓVEL - 29/04', spend: 19.59, impressions: 1654, clicks: 38, ctr: 2.30, leads: 8, lead_type: 'whatsapp', actions: { messaging_conversation_started_7d: 8 }}
  ]
};

// Cidades por conta (default a partir do business_city)
const ACCOUNT_CITIES = {
  'act_478905369997301': 'Poços de Caldas',
  'act_957167073037577': 'Parauapebas',  // PROMOVE RN
  'act_1466530014727381': 'Brasília',
  'act_1275206380648285': 'Rio Branco',
  'act_767057339654401': 'Parauapebas',
  'act_1774021543221635': 'Poços de Caldas',
  'act_1130730115332076': 'Senhor do Bonfim',
  'act_1285988570326497': 'Parauapebas'
};

// Detectar cidade no nome da campanha (tem prioridade sobre business_city)
function detectCityFromName(name, accId) {
  const u = name.toUpperCase();
  if (u.includes('CANAÃ') || u.includes('CANAA')) return 'Cananã dos Carajás';
  if (u.includes('PARAUPEBAS') || u.includes('PARAUAPEBAS')) return 'Parauapebas';
  return ACCOUNT_CITIES[accId];
}

// Categoria/produto pelo nome
function categorize(name) {
  const u = name.toUpperCase();
  if (u.includes('CAMINH')) return 'CAMINHÃO';
  if (u.includes('MOTO')) return 'MOTO';
  if (u.includes('VAGA')) return 'VAGA DE EMPREGO';
  if (u.includes('VEICULO') || u.includes('CARRO')) return 'CARRO';
  if (u.includes('IMOVEL') || u.includes('IMÓVEL')) return 'IMÓVEL';
  if (u.includes('CONSULTA') || u.includes('GINECOL') || u.includes('NINFOPLAS') || u.includes('IMPLANTE') || u.includes('BLEFARO') || u.includes('PAULO') || u.includes('DRA.') || u.includes('DR ALAN') || u.includes('DR.PAULO')) return 'CONSULTA';
  return 'OUTROS';
}

// Tipo do report (mapeia lead_type interno)
function tipoLabel(lt) {
  if (lt === 'form') return 'FORMULÁRIO';
  if (lt === 'whatsapp') return 'WHATSAPP';
  if (lt === 'pixel') return 'CONVERSÃO PERSONALIZADA';
  return 'OUTROS';
}

// Última data com gasto significativo (>= R$ 1)
function lastSpendDate(accId) {
  const d = daily[accId]?.days || {};
  const dates = Object.keys(d).sort();
  for (let i = dates.length - 1; i >= 0; i--) {
    if (d[dates[i]] >= 1.0) return dates[i];
  }
  return dates[dates.length - 1] || '2026-05-03';
}

// Formatar data BR
function fmtDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const fmtBRL = (n) => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ===== Construir relatório =====
const report = [];
let GRAND_TOTAL = 0;

const orderAccounts = [
  'act_478905369997301',
  'act_957167073037577',
  'act_1466530014727381',
  'act_1275206380648285',
  'act_767057339654401',
  'act_1774021543221635',
  'act_1130730115332076',
  'act_1285988570326497'
];

orderAccounts.forEach(accId => {
  const acc = data.accounts[accId];
  if (!acc || !acc.campaigns) return;

  // Filtra campanhas com gasto no período
  const validCampaigns = acc.campaigns.filter(c => c.spend > 0);
  if (validCampaigns.length === 0) return;

  // Total spend do período
  const totalSpend = validCampaigns.reduce((s, c) => s + c.spend, 0);
  if (totalSpend < 1) return; // ignora contas sem gasto significativo

  // Agrupar por (categoria + cidade + tipo)
  const groups = {};
  validCampaigns.forEach(c => {
    const cat = categorize(c.name);
    const city = detectCityFromName(c.name, accId);
    const tipo = tipoLabel(c.lead_type);
    const key = `${cat}|${city}|${tipo}`;
    if (!groups[key]) groups[key] = { cat, city, tipo, leads: 0, spendWithLeads: 0, totalSpend: 0, campaigns: [] };
    groups[key].leads += c.leads || 0;
    groups[key].totalSpend += c.spend;
    if ((c.leads || 0) > 0) groups[key].spendWithLeads += c.spend;
    groups[key].campaigns.push(c);
  });

  const lastDate = lastSpendDate(accId);
  const startDate = '2026-04-27';
  GRAND_TOTAL += totalSpend;

  report.push({
    accId, accName: acc.name,
    startDate, lastDate,
    totalSpend,
    groups: Object.values(groups).sort((a, b) => b.leads - a.leads || b.totalSpend - a.totalSpend)
  });
});

// ===== HTML =====
const accountSections = report.map(acc => {
  const groupsHtml = acc.groups.map(g => {
    // CPL ponderado, ignorando campanhas com 0 leads
    let cplLine;
    if (g.leads > 0) {
      const cpl = g.spendWithLeads / g.leads;
      cplLine = `<div class="line">Custo por lead: <strong>${fmtBRL(cpl)}</strong></div>`;
    } else {
      cplLine = `<div class="line">Custo por lead: <strong>—</strong></div>`;
    }
    return `
      <div class="group">
        <div class="title">${g.cat} - ${g.city} - ${g.tipo}</div>
        <div class="line">LEADS: <strong>${g.leads}</strong></div>
        ${cplLine}
      </div>`;
  }).join('');

  return `
    <div class="account">
      <h2>${acc.accName} <span class="period">— ${fmtDate(acc.startDate)} a ${fmtDate(acc.lastDate)}</span></h2>
      ${groupsHtml}
      <div class="total">Valor gasto total: <strong>${fmtBRL(acc.totalSpend)}</strong></div>
    </div>`;
}).join('');

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Meta Ads — 27/04 a 03/05/2026</title>
<style>
@page { size: A4; margin: 16mm 14mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #1f2937; font-size: 11pt; line-height: 1.5; margin: 0; }
h1 { font-size: 22pt; margin: 0 0 4pt 0; color: #111827; border-bottom: 3px solid #1d4ed8; padding-bottom: 8pt; }
.subtitle { color: #6b7280; font-size: 10pt; margin-bottom: 14pt; }
.summary { background: linear-gradient(135deg, #1d4ed8, #1e40af); color: white; padding: 14pt 18pt; border-radius: 8pt; margin-bottom: 18pt; }
.summary-label { font-size: 9pt; text-transform: uppercase; letter-spacing: 1pt; opacity: 0.85; }
.summary-value { font-size: 22pt; font-weight: 700; margin-top: 2pt; }
.account { page-break-inside: avoid; margin-bottom: 14pt; padding: 12pt 16pt; border: 1px solid #e5e7eb; border-radius: 6pt; background: #fafafa; }
.account h2 { font-size: 13pt; margin: 0 0 10pt 0; color: #1d4ed8; border-bottom: 1px solid #d1d5db; padding-bottom: 5pt; }
.account h2 .period { color: #6b7280; font-weight: 400; font-size: 10.5pt; }
.group { margin: 8pt 0 12pt 0; padding-left: 6pt; border-left: 3px solid #93c5fd; }
.title { font-weight: 600; color: #111827; margin-bottom: 2pt; }
.line { margin-left: 6pt; color: #374151; font-size: 10pt; }
.total { margin-top: 10pt; padding-top: 8pt; border-top: 1px dashed #d1d5db; font-size: 11pt; color: #111827; }
.grand { margin-top: 18pt; padding: 14pt 18pt; background: #1d4ed8; color: white; border-radius: 6pt; font-size: 14pt; font-weight: 700; text-align: center; }
.note { background: #fef3c7; border-left: 3px solid #f59e0b; padding: 8pt 10pt; border-radius: 3pt; font-size: 9.5pt; color: #78350f; margin-top: 14pt; }
</style>
</head>
<body>

<h1>Relatório Meta Ads</h1>
<div class="subtitle">Período: 27/04/2026 a 03/05/2026 — agrupado por PRODUTO + CIDADE + TIPO</div>

<div class="summary">
  <div class="summary-label">Gasto total geral consolidado</div>
  <div class="summary-value">${fmtBRL(GRAND_TOTAL)}</div>
</div>

${accountSections}

<div class="grand">💰 GASTO TOTAL GERAL CONSOLIDADO: ${fmtBRL(GRAND_TOTAL)}</div>

<div class="note">
  <strong>Metodologia:</strong> Período padrão 27/04 a 03/05/2026. Quando uma conta parou de gastar antes de 03/05, a data final exibida é a do último dia com gasto significativo (≥ R$ 1,00). Leads são contados conforme o tipo de campanha: <strong>FORMULÁRIO</strong> usa <code>onsite_conversion.lead_grouped</code>; <strong>WHATSAPP</strong> usa <code>messaging_conversation_started_7d</code>; <strong>CONVERSÃO PERSONALIZADA</strong> usa <code>fb_pixel_lead</code> ou eventos custom. CPL = soma do gasto das campanhas com leads ÷ leads totais (campanhas com 0 leads são ignoradas no cálculo, mas o spend delas entra no Valor Gasto Total da conta).
</div>

</body>
</html>`;

const htmlPath = path + 'relatorio_full.html';
fs.writeFileSync(htmlPath, html);
console.log('HTML gerado:', htmlPath);
console.log('GRAND_TOTAL:', fmtBRL(GRAND_TOTAL));
console.log('\\nPreview de contas:');
report.forEach(a => console.log(' -', a.accName, '|', a.startDate, 'a', a.lastDate, '| spend:', fmtBRL(a.totalSpend), '| grupos:', a.groups.length));
