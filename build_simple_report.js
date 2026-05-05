const fs = require('fs');
const path = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/';

const data = JSON.parse(fs.readFileSync(path + 'report_data.json', 'utf8'));
const daily = JSON.parse(fs.readFileSync(path + 'daily_spend.json', 'utf8'));

// Preencher placeholders das 3 contas com dados inline
data.accounts['act_478905369997301'] = {
  name: 'CA - Consórcio Certicon',
  campaigns: [
    { name: '02 - CAMINHÃO- CODICIONAL - 27/11/25', spend: 20.96, leads: 3, lead_type: 'form' },
    { name: '1/0 - CAMINHÃO - SIMULADOR - 29/01', spend: 38.67, leads: 3, lead_type: 'pixel' },
    { name: '1/3 - IMÓVEL - SIMULADOR - 02/02', spend: 22.80, leads: 7, lead_type: 'pixel' },
    { name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', spend: 21.68, leads: 8, lead_type: 'form' },
    { name: '01/1 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', spend: 26.36, leads: 6, lead_type: 'form' },
    { name: '1/0 - CAMINHÃO - SIMULADOR - 24/04', spend: 0.80, leads: 0, lead_type: 'pixel' },
    { name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 25/04', spend: 0.83, leads: 0, lead_type: 'form' },
    { name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 25/04', spend: 22.45, leads: 5, lead_type: 'form' },
    { name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 27/04', spend: 59.21, leads: 22, lead_type: 'form' }
  ]
};
// Topázio: nome contém WHATSAPP → todas devem ser WHATSAPP, usar messaging_conversation_started_7d
data.accounts['act_1466530014727381'] = {
  name: 'CA - Topázio - 3356',
  campaigns: [
    { name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 31/02', spend: 94.42, leads: 28, lead_type: 'whatsapp' },
    { name: '03/10 - IMOVEL - FORMULÁRIO WHATSAPP - 03/04', spend: 68.15, leads: 25, lead_type: 'whatsapp' },
    { name: '04 - IMOVEL - FORMULÁRIO WHATSAPP - 18/04', spend: 15.92, leads: 0, lead_type: 'whatsapp' },
    { name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 27/04', spend: 94.04, leads: 34, lead_type: 'whatsapp' },
    { name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP -- 29/04', spend: 26.93, leads: 9, lead_type: 'whatsapp' }
  ]
};
data.accounts['act_1774021543221635'] = {
  name: 'CA - 04 Certicon - 0044',
  campaigns: [
    { name: '02 - IMÓVEL 0116 - 25/04', spend: 47.41, leads: 10, lead_type: 'whatsapp' },
    { name: '01 - IMÓVEL 0116 - 28/04', spend: 20.84, leads: 4, lead_type: 'whatsapp' },
    { name: '01 - IMÓVEL - 29/04', spend: 19.59, leads: 8, lead_type: 'whatsapp' }
  ]
};

// Regra: cidade só aparece no relatório se estiver EXPLÍCITA no nome da campanha.
// Se o nome da campanha não tiver cidade, o grupo fica "PRODUTO - TIPO" (sem cidade).
function detectCity(name) {
  const u = name.toUpperCase();
  if (u.includes('CANAÃ') || u.includes('CANAA')) return 'Cananã dos Carajás';
  if (u.includes('PARAUPEBAS') || u.includes('PARAUAPEBAS')) return 'Parauapebas';
  if (u.includes('POÇOS DE CALDAS') || u.includes('POCOS DE CALDAS')) return 'Poços de Caldas';
  if (u.includes('BRASÍLIA') || u.includes('BRASILIA')) return 'Brasília';
  if (u.includes('RIO BRANCO')) return 'Rio Branco';
  if (u.includes('SENHOR DO BONFIM')) return 'Senhor do Bonfim';
  if (u.includes('NATAL')) return 'Natal';
  if (u.includes('MOSSORÓ') || u.includes('MOSSORO')) return 'Mossoró';
  if (u.includes('CASTANHAL')) return 'Castanhal';
  if (u.includes('ITABERABA')) return 'Itaberaba';
  if (u.includes('ELDORADO')) return 'Eldorado dos Carajás';
  if (u.includes('CURITIBA')) return 'Curitiba';
  return null;  // sem cidade no nome → não incluir no relatório
}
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
function tipoLabel(lt, campaignName) {
  // Override: nome contém WHATSAPP → WHATSAPP, sempre
  if (campaignName && campaignName.toUpperCase().includes('WHATSAPP')) return 'WHATSAPP';
  // Override: CLIENTE CONTEMPLADO → categoria de engajamento (sem lead direto)
  if (campaignName && campaignName.toUpperCase().includes('CLIENTE CONTEMPLADO')) return 'ENGAJAMENTO';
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

const orderAccounts = [
  'act_478905369997301', 'act_957167073037577', 'act_1466530014727381',
  'act_1275206380648285', 'act_767057339654401', 'act_1774021543221635',
  'act_1130730115332076', 'act_1285988570326497'
];

const reportLines = [];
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
    const city = detectCity(c.name);  // pode ser null
    const tipo = tipoLabel(c.lead_type, c.name);
    const key = `${cat}|${city || ''}|${tipo}`;
    if (!groups[key]) groups[key] = { cat, city, tipo, leads: 0, spendWithLeads: 0 };
    groups[key].leads += c.leads || 0;
    if ((c.leads || 0) > 0) groups[key].spendWithLeads += c.spend;
  });

  GRAND_TOTAL += totalSpend;

  const startDate = fmtDate('2026-04-27');
  const endDate = fmtDate(lastSpendDate(accId));

  // Bloco de texto da conta (formato simples)
  reportLines.push(`${acc.name} - ${startDate} a ${endDate}`);
  reportLines.push('');

  const orderedGroups = Object.values(groups).sort((a, b) => {
    const ord = ['IMÓVEL', 'CARRO', 'CAMINHÃO', 'MOTO', 'VAGA DE EMPREGO', 'CONSULTA', 'CLIENTE CONTEMPLADO', 'OUTROS'];
    const ai = ord.indexOf(a.cat); const bi = ord.indexOf(b.cat);
    if (ai !== bi) return ai - bi;
    return b.leads - a.leads;
  });

  orderedGroups.forEach(g => {
    const cpl = g.leads > 0 ? fmtBRL(g.spendWithLeads / g.leads) : '—';
    // Cidade só entra se foi detectada no nome da campanha
    const titulo = g.city ? `${g.cat} - ${g.city} - ${g.tipo}` : `${g.cat} - ${g.tipo}`;
    reportLines.push(titulo);
    reportLines.push(`LEADS: ${g.leads}`);
    reportLines.push(`Custo por lead: ${cpl}`);
    reportLines.push('');
  });

  reportLines.push(`Valor gasto total: ${fmtBRL(totalSpend)}`);
  reportLines.push('');
  reportLines.push('---');
  reportLines.push('');
});

reportLines.push('');
reportLines.push(`Gasto total geral consolidado: ${fmtBRL(GRAND_TOTAL)}`);

// Cabeçalho do relatório
const header = [
  'Relatório Meta Ads',
  'Período: 27/04/2026 a 03/05/2026',
  '',
  '---',
  ''
];

const fullText = [...header, ...reportLines].join('\n');

// HTML simples — Arial 12pt, sem cores, sem negrito, sem tabelas
const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Meta Ads</title>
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

const htmlPath = path + 'relatorio_simples.html';
fs.writeFileSync(htmlPath, html);
console.log('HTML salvo em:', htmlPath);
console.log('Total geral:', fmtBRL(GRAND_TOTAL));
console.log('Linhas no relatório:', fullText.split('\n').length);
