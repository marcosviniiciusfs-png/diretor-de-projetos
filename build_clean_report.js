const fs = require('fs');
const path = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/';

const data = JSON.parse(fs.readFileSync(path + 'report_data.json', 'utf8'));
const daily = JSON.parse(fs.readFileSync(path + 'daily_spend.json', 'utf8'));

// Preencher placeholders
data.accounts['act_478905369997301'] = {
  name: 'CA - Consórcio Certicon', city: 'Poços de Caldas',
  campaigns: [
    { id: '120235615630050726', name: '02 - CAMINHÃO- CODICIONAL - 27/11/25', spend: 20.96, impressions: 1396, clicks: 27, ctr: 1.93, leads: 3, lead_type: 'form' },
    { id: '120238821859060726', name: '1/0 - CAMINHÃO - SIMULADOR - 29/01', spend: 38.67, impressions: 3140, clicks: 36, ctr: 1.15, leads: 3, lead_type: 'pixel' },
    { id: '120240279953390726', name: '1/3 - IMÓVEL - SIMULADOR - 02/02', spend: 22.80, impressions: 3542, clicks: 127, ctr: 3.59, leads: 7, lead_type: 'pixel' },
    { id: '120241097127960726', name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', spend: 21.68, impressions: 2760, clicks: 76, ctr: 2.75, leads: 8, lead_type: 'form' },
    { id: '120241097128010726', name: '01/1 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', spend: 26.36, impressions: 2953, clicks: 60, ctr: 2.03, leads: 6, lead_type: 'form' },
    { id: '120243197197310726', name: '1/0 - CAMINHÃO - SIMULADOR - 24/04', spend: 0.80, impressions: 56, clicks: 2, ctr: 3.57, leads: 0, lead_type: 'pixel' },
    { id: '120243279409060726', name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 25/04', spend: 0.83, impressions: 50, clicks: 0, ctr: 0, leads: 0, lead_type: 'form' },
    { id: '120243279409080726', name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 25/04', spend: 22.45, impressions: 2400, clicks: 55, ctr: 2.29, leads: 5, lead_type: 'form' },
    { id: '120243409515900726', name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 27/04', spend: 59.21, impressions: 7009, clicks: 158, ctr: 2.25, leads: 22, lead_type: 'form' }
  ]
};
data.accounts['act_1466530014727381'] = {
  name: 'CA - Topázio - 3356', city: 'Brasília',
  campaigns: [
    { id: '120243970359740652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 31/02', spend: 94.42, impressions: 4064, clicks: 96, ctr: 2.36, leads: 6, lead_type: 'form' },
    { id: '120244180442680652', name: '03/10 - IMOVEL - FORMULÁRIO WHATSAPP - 03/04', spend: 68.15, impressions: 2021, clicks: 101, ctr: 5.00, leads: 4, lead_type: 'form' },
    { id: '120245122582260652', name: '04 - IMOVEL - FORMULÁRIO WHATSAPP - 18/04', spend: 15.92, impressions: 581, clicks: 19, ctr: 3.27, leads: 0, lead_type: 'whatsapp' },
    { id: '120245810486800652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 27/04', spend: 94.04, impressions: 4424, clicks: 163, ctr: 3.68, leads: 9, lead_type: 'form' },
    { id: '120245945276160652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP -- 29/04', spend: 26.93, impressions: 1684, clicks: 43, ctr: 2.55, leads: 2, lead_type: 'form' }
  ]
};
data.accounts['act_1774021543221635'] = {
  name: 'CA - 04 Certicon - 0044', city: 'Poços de Caldas',
  campaigns: [
    { id: '120243460346260296', name: '02 - IMÓVEL 0116 - 25/04', spend: 47.41, impressions: 3872, clicks: 47, ctr: 1.21, leads: 10, lead_type: 'whatsapp' },
    { id: '120243724554390296', name: '01 - IMÓVEL 0116 - 28/04', spend: 20.84, impressions: 1573, clicks: 14, ctr: 0.89, leads: 4, lead_type: 'whatsapp' },
    { id: '120243724692470296', name: '01 - IMÓVEL - 29/04', spend: 19.59, impressions: 1654, clicks: 38, ctr: 2.30, leads: 8, lead_type: 'whatsapp' }
  ]
};

const ACCOUNT_CITIES = {
  'act_478905369997301': 'Poços de Caldas',
  'act_957167073037577': 'Parauapebas',
  'act_1466530014727381': 'Brasília',
  'act_1275206380648285': 'Rio Branco',
  'act_767057339654401': 'Parauapebas',
  'act_1774021543221635': 'Poços de Caldas',
  'act_1130730115332076': 'Senhor do Bonfim',
  'act_1285988570326497': 'Parauapebas'
};

function detectCity(name, accId) {
  const u = name.toUpperCase();
  if (u.includes('CANAÃ') || u.includes('CANAA')) return 'Cananã dos Carajás';
  if (u.includes('PARAUPEBAS') || u.includes('PARAUAPEBAS')) return 'Parauapebas';
  return ACCOUNT_CITIES[accId];
}

function categorize(name) {
  const u = name.toUpperCase();
  if (u.includes('CAMINH')) return 'CAMINHÃO';
  if (u.includes('MOTO')) return 'MOTO';
  if (u.includes('VAGA')) return 'VAGA DE EMPREGO';
  if (u.includes('VEICULO') || u.includes('CARRO')) return 'CARRO';
  if (u.includes('IMOVEL') || u.includes('IMÓVEL')) return 'IMÓVEL';
  return 'OUTROS';
}

function tipoLabel(lt) {
  if (lt === 'form') return 'FORMULÁRIO';
  if (lt === 'whatsapp') return 'WHATSAPP';
  if (lt === 'pixel') return 'CONVERSÃO PERSONALIZADA';
  return 'OUTROS';
}

function lastSpendDate(accId) {
  const d = daily[accId]?.days || {};
  const dates = Object.keys(d).sort();
  for (let i = dates.length - 1; i >= 0; i--) {
    if (d[dates[i]] >= 1.0) return dates[i];
  }
  return dates[dates.length - 1] || '2026-05-03';
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const fmtBRL = (n) => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Construir contas
const orderAccounts = [
  'act_478905369997301', 'act_957167073037577', 'act_1466530014727381',
  'act_1275206380648285', 'act_767057339654401', 'act_1774021543221635',
  'act_1130730115332076', 'act_1285988570326497'
];

const report = [];
let GRAND_TOTAL = 0;

orderAccounts.forEach(accId => {
  const acc = data.accounts[accId];
  if (!acc || !acc.campaigns) return;
  const valid = acc.campaigns.filter(c => c.spend > 0);
  if (valid.length === 0) return;
  const totalSpend = valid.reduce((s, c) => s + c.spend, 0);
  if (totalSpend < 1) return;

  const groups = {};
  valid.forEach(c => {
    const cat = categorize(c.name);
    const city = detectCity(c.name, accId);
    const tipo = tipoLabel(c.lead_type);
    const key = `${cat}|${city}|${tipo}`;
    if (!groups[key]) groups[key] = { cat, city, tipo, leads: 0, spendWithLeads: 0, totalSpend: 0 };
    groups[key].leads += c.leads || 0;
    groups[key].totalSpend += c.spend;
    if ((c.leads || 0) > 0) groups[key].spendWithLeads += c.spend;
  });

  GRAND_TOTAL += totalSpend;
  report.push({
    accId, accName: acc.name,
    startDate: '2026-04-27',
    lastDate: lastSpendDate(accId),
    totalSpend,
    groups: Object.values(groups).sort((a, b) => {
      // Ordenar por categoria (IMÓVEL primeiro, depois CARRO, CAMINHÃO, etc)
      const order = ['IMÓVEL', 'CARRO', 'CAMINHÃO', 'MOTO', 'VAGA DE EMPREGO', 'CONSULTA', 'OUTROS'];
      const ai = order.indexOf(a.cat); const bi = order.indexOf(b.cat);
      if (ai !== bi) return ai - bi;
      return b.leads - a.leads;
    })
  });
});

// HTML — formato limpo e legível
const accountsHtml = report.map((acc, idx) => {
  const groupsHtml = acc.groups.map(g => {
    const cpl = g.leads > 0 ? fmtBRL(g.spendWithLeads / g.leads) : '—';
    return `
      <div class="grupo">
        <div class="grupo-titulo">${g.cat} • ${g.city} • ${g.tipo}</div>
        <div class="metricas">
          <div class="metrica"><span class="label">LEADS:</span> <span class="valor">${g.leads}</span></div>
          <div class="metrica"><span class="label">Custo por lead:</span> <span class="valor">${cpl}</span></div>
        </div>
      </div>`;
  }).join('');

  return `
    <section class="conta ${idx > 0 ? 'page-break' : ''}">
      <header class="conta-header">
        <h2>${acc.accName}</h2>
        <div class="periodo">${fmtDate(acc.startDate)} a ${fmtDate(acc.lastDate)}</div>
      </header>
      <div class="grupos">
        ${groupsHtml}
      </div>
      <footer class="total-conta">
        Valor gasto total: <strong>${fmtBRL(acc.totalSpend)}</strong>
      </footer>
    </section>`;
}).join('');

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Meta Ads — 27/04 a 03/05/2026</title>
<style>
@page { size: A4; margin: 22mm 18mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
  color: #111827;
  font-size: 12pt;
  line-height: 1.6;
  background: white;
}

/* ====== CAPA ====== */
.capa {
  text-align: center;
  padding: 60pt 0 40pt 0;
  page-break-after: always;
}
.capa h1 {
  font-size: 32pt;
  font-weight: 700;
  color: #1d4ed8;
  margin-bottom: 8pt;
  letter-spacing: -0.5pt;
}
.capa .sub {
  font-size: 14pt;
  color: #6b7280;
  margin-bottom: 50pt;
}
.capa .periodo-box {
  display: inline-block;
  background: #1d4ed8;
  color: white;
  padding: 16pt 32pt;
  border-radius: 8pt;
  font-size: 16pt;
  font-weight: 600;
  margin-bottom: 40pt;
}
.capa .total-geral {
  margin-top: 40pt;
  padding: 24pt;
  background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
  border: 2px solid #10b981;
  border-radius: 12pt;
  display: inline-block;
}
.capa .total-geral .label {
  font-size: 11pt;
  text-transform: uppercase;
  letter-spacing: 1pt;
  color: #047857;
  font-weight: 600;
}
.capa .total-geral .valor {
  font-size: 32pt;
  font-weight: 700;
  color: #065f46;
  margin-top: 6pt;
}
.capa .info-rodape {
  margin-top: 50pt;
  font-size: 10pt;
  color: #9ca3af;
  font-style: italic;
}

/* ====== CONTAS ====== */
.conta {
  padding: 0;
  margin: 0;
}
.conta.page-break {
  page-break-before: always;
}

.conta-header {
  border-bottom: 3px solid #1d4ed8;
  padding-bottom: 14pt;
  margin-bottom: 28pt;
}
.conta-header h2 {
  font-size: 20pt;
  font-weight: 700;
  color: #1d4ed8;
  margin-bottom: 4pt;
}
.conta-header .periodo {
  font-size: 13pt;
  color: #6b7280;
  font-weight: 500;
}

.grupos {
  margin-bottom: 30pt;
}
.grupo {
  padding: 16pt 18pt;
  margin-bottom: 14pt;
  background: #f9fafb;
  border-left: 5px solid #3b82f6;
  border-radius: 0 6pt 6pt 0;
  page-break-inside: avoid;
}
.grupo-titulo {
  font-size: 13pt;
  font-weight: 700;
  color: #111827;
  margin-bottom: 10pt;
  letter-spacing: 0.3pt;
}
.metricas {
  display: flex;
  flex-direction: column;
  gap: 4pt;
}
.metrica {
  font-size: 12pt;
  color: #374151;
}
.metrica .label {
  display: inline-block;
  min-width: 130pt;
  font-weight: 500;
}
.metrica .valor {
  font-weight: 700;
  color: #111827;
}

.total-conta {
  margin-top: 24pt;
  padding: 14pt 18pt;
  background: #1e40af;
  color: white;
  border-radius: 6pt;
  font-size: 14pt;
  text-align: right;
}
.total-conta strong {
  font-size: 18pt;
  margin-left: 8pt;
}

/* ====== RODAPÉ FINAL ====== */
.rodape-final {
  page-break-before: always;
  padding: 40pt 0;
  text-align: center;
}
.rodape-final h2 {
  font-size: 18pt;
  color: #1d4ed8;
  margin-bottom: 24pt;
}
.rodape-final .total-geral-card {
  display: inline-block;
  padding: 30pt 50pt;
  background: linear-gradient(135deg, #1d4ed8, #1e40af);
  color: white;
  border-radius: 12pt;
  margin: 20pt 0;
}
.rodape-final .total-geral-card .label {
  font-size: 12pt;
  text-transform: uppercase;
  letter-spacing: 1.5pt;
  opacity: 0.9;
}
.rodape-final .total-geral-card .valor {
  font-size: 38pt;
  font-weight: 700;
  margin-top: 8pt;
}
.metodologia {
  margin-top: 40pt;
  padding: 18pt 22pt;
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  border-radius: 4pt;
  text-align: left;
  font-size: 10pt;
  color: #78350f;
  line-height: 1.7;
}
.metodologia h3 { font-size: 11pt; margin-bottom: 8pt; color: #78350f; }
.metodologia ul { margin-left: 18pt; margin-top: 6pt; }
.metodologia li { margin-bottom: 4pt; }

</style>
</head>
<body>

<!-- ====== CAPA ====== -->
<div class="capa">
  <h1>Relatório Meta Ads</h1>
  <div class="sub">Performance por Produto, Cidade e Tipo de Campanha</div>
  <div class="periodo-box">27 de abril de 2026 a 03 de maio de 2026</div>
  <div class="total-geral">
    <div class="label">Gasto Total Consolidado</div>
    <div class="valor">${fmtBRL(GRAND_TOTAL)}</div>
  </div>
  <div class="info-rodape">${report.length} contas analisadas · Gerado em ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</div>
</div>

<!-- ====== CONTAS ====== -->
${accountsHtml}

<!-- ====== RODAPÉ ====== -->
<div class="rodape-final">
  <h2>Resumo Geral</h2>
  <div class="total-geral-card">
    <div class="label">💰 Gasto Total Consolidado</div>
    <div class="valor">${fmtBRL(GRAND_TOTAL)}</div>
  </div>
  <div class="metodologia">
    <h3>Metodologia</h3>
    <ul>
      <li>Período padrão: <strong>27/04/2026 a 03/05/2026</strong>. Contas que pararam de gastar antes de 03/05 mostram a data do último dia com gasto significativo (≥ R$ 1,00).</li>
      <li><strong>FORMULÁRIO</strong>: leads via formulário Meta (<code>onsite_conversion.lead_grouped</code>).</li>
      <li><strong>WHATSAPP</strong>: leads via conversa iniciada (<code>messaging_conversation_started_7d</code>).</li>
      <li><strong>CONVERSÃO PERSONALIZADA</strong>: leads via pixel/conversão custom (<code>fb_pixel_lead</code> ou eventos custom).</li>
      <li>Custo por lead = soma do gasto das campanhas com leads ÷ total de leads do grupo. Campanhas com 0 leads são ignoradas no cálculo do CPL, mas o gasto delas entra no Valor Total da conta.</li>
      <li>Contas e campanhas sem gasto no período ou pausadas há mais de 7 dias foram omitidas.</li>
    </ul>
  </div>
</div>

</body>
</html>`;

const htmlPath = path + 'relatorio_clean.html';
fs.writeFileSync(htmlPath, html);
console.log('HTML salvo em:', htmlPath);
console.log('Total geral:', fmtBRL(GRAND_TOTAL));
console.log('Contas no relatório:', report.length);
report.forEach(a => console.log(' →', a.accName, '|', fmtDate(a.startDate), 'a', fmtDate(a.lastDate), '|', a.groups.length, 'grupos'));
