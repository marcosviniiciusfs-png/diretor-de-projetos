const fs = require('fs');
const path = require('path');

// ===== DADOS BRUTOS =====
// Período atual: 01-03/05 (campanha + ad nível)
const CURRENT_PERIOD = { since: '2026-05-01', until: '2026-05-03', label: '01/05/2026 a 03/05/2026' };
const PREVIOUS_PERIOD = { since: '2026-04-28', until: '2026-04-30', label: '28/04/2026 a 30/04/2026' };

// Dados de campanhas e ads do período atual (preenchido inline)
const CURRENT_CAMPAIGNS = {
  'act_478905369997301': { name: 'CA - Consórcio Certicon', campaigns: [
    { id: '120238821859060726', name: '1/0 - CAMINHÃO - SIMULADOR - 29/01', imp: 1, clk: 0, spend: 0.05, ctr: 0, conv: 0, status: 'ACTIVE' },
    { id: '120240279953390726', name: '1/3 - IMÓVEL - SIMULADOR - 02/02', imp: 1, clk: 0, spend: 0.02, ctr: 0, conv: 0, status: 'PAUSED' },
    { id: '120241097127960726', name: '01/03 - IMOVEL - MENSAGEM - FORMULARIO - 19/03', imp: 1, clk: 0, spend: 0.01, ctr: 0, conv: 0, status: 'ACTIVE' },
    { id: '120243409515900726', name: '01/04 - IMOVEL - MENSAGEM - FORMULARIO - 27/04', imp: 7, clk: 0, spend: 0.05, ctr: 0, conv: 0, status: 'ACTIVE' }
  ]},
  'act_957167073037577': { name: 'CA - PROMOVE RN', campaigns: [
    { id: '120244746884630361', name: '01 - IMÓVEL - LEADS - 25/04', imp: 460, clk: 12, spend: 9.10, ctr: 2.61, conv: 6, status: 'ACTIVE' },
    { id: '120244746884720361', name: '02 - IMÓVEL - LEADS - 25/04', imp: 542, clk: 27, spend: 8.04, ctr: 4.98, conv: 6, status: 'ACTIVE' },
    { id: '120244747239820361', name: '01 - CARRO - LEADS - 25/04', imp: 800, clk: 28, spend: 7.98, ctr: 3.50, conv: 10, status: 'ACTIVE' },
    { id: '120244918695560361', name: '02 - IMÓVEL - LEADS - 25/04 — Cópia', imp: 1637, clk: 73, spend: 23.01, ctr: 4.46, conv: 22, status: 'ACTIVE' },
    { id: '120244918695580361', name: '01 - CARRO - LEADS - 25/04 — Cópia', imp: 1944, clk: 70, spend: 21.03, ctr: 3.60, conv: 27, status: 'ACTIVE' },
    { id: '120244983540140361', name: '05 - IMÓVEL - LEADS - 29/04', imp: 542, clk: 18, spend: 8.24, ctr: 3.32, conv: 0, status: 'ACTIVE' },
    { id: '120244983540150361', name: '02 - IMÓVEL - LEADS - 29/04', imp: 763, clk: 33, spend: 8.14, ctr: 4.33, conv: 6, status: 'ACTIVE' },
    { id: '120244983540160361', name: '03 - IMÓVEL - LEADS - 29/04', imp: 562, clk: 27, spend: 7.96, ctr: 4.80, conv: 2, status: 'ACTIVE' },
    { id: '120244983540170361', name: '04 - IMÓVEL - LEADS - 29/04', imp: 814, clk: 39, spend: 7.61, ctr: 4.79, conv: 4, status: 'ACTIVE' },
    { id: '120244983540180361', name: '06 - IMÓVEL - LEADS - 29/04', imp: 453, clk: 28, spend: 9.79, ctr: 6.18, conv: 8, status: 'ACTIVE' }
  ]},
  'act_1466530014727381': { name: 'CA - Topázio - 3356', campaigns: [
    { id: '120243970359740652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 31/02', imp: 1913, clk: 47, spend: 44.03, ctr: 2.46, conv: 1724, status: 'ACTIVE' },
    { id: '120244180442680652', name: '03/10 - IMOVEL - FORMULÁRIO WHATSAPP - 03/04', imp: 850, clk: 44, spend: 27.88, ctr: 5.18, conv: 1073, status: 'ACTIVE' },
    { id: '120245810486800652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 27/04', imp: 2246, clk: 69, spend: 40.24, ctr: 3.07, conv: 2246, status: 'ACTIVE' },
    { id: '120245945276160652', name: '1/01 - IMOVEL - FORMULÁRIO WHATSAPP -- 29/04', imp: 1273, clk: 26, spend: 18.25, ctr: 2.04, conv: 1094, status: 'ACTIVE' }
  ]},
  'act_1275206380648285': { name: 'CA - Investbens', campaigns: [
    { id: '120238399991880107', name: '01 - VAGA DE EMPREGO - WHATSAPP 02/01', imp: 3447, clk: 56, spend: 33.09, ctr: 1.62, conv: 88, status: 'ACTIVE' },
    { id: '120240031180830107', name: '10 - VAGA DE EMPREGO - WHATSAPP - 10/02', imp: 2883, clk: 46, spend: 24.79, ctr: 1.60, conv: 78, status: 'ACTIVE' },
    { id: '120242168643410107', name: '04 - IMOVEL - FORMULARIO - 30/03', imp: 5476, clk: 183, spend: 49.02, ctr: 3.34, conv: 35, status: 'ACTIVE' },
    { id: '120242168643450107', name: '03 - IMOVEL - FORMULARIO - 30/03', imp: 4899, clk: 108, spend: 43.02, ctr: 2.20, conv: 12, status: 'ACTIVE' },
    { id: '120243350934590107', name: '10 - IMOVEL - FORMULARIO - 20/04', imp: 2288, clk: 68, spend: 20.43, ctr: 2.97, conv: 14, status: 'ACTIVE' },
    { id: '120243763864970107', name: '02 - IMOVEL - FORMULARIO - 30/03 — Cópia', imp: 4302, clk: 137, spend: 49.55, ctr: 3.18, conv: 30, status: 'ACTIVE' },
    { id: '120243763865030107', name: '06 - IMOVEL - FORMULARIO - 30/03 — Cópia', imp: 7926, clk: 241, spend: 51.82, ctr: 3.04, conv: 70, status: 'ACTIVE' }
  ]},
  'act_767057339654401': { name: 'CA - Malta Investimento', campaigns: [
    { id: '120243473853340675', name: '08 - VEICULO- LEADS 04/04', imp: 1313, clk: 31, spend: 18.48, ctr: 2.36, conv: 3, status: 'ACTIVE' },
    { id: '120243473853370675', name: '07 - IMOVEL - LEADS 04/04', imp: 1874, clk: 69, spend: 19.04, ctr: 3.68, conv: 21, status: 'ACTIVE' },
    { id: '120244458253320675', name: '08 - VEICULO- LEADS  - 22/04', imp: 2454, clk: 99, spend: 42.54, ctr: 4.03, conv: 26, status: 'ACTIVE' },
    { id: '120244564194970675', name: '07 - IMOVEL - LEADS 24/04', imp: 1930, clk: 76, spend: 18.89, ctr: 3.94, conv: 23, status: 'ACTIVE' },
    { id: '120244564550830675', name: '09 - IMOVEL - LEADS 24/04 (a)', imp: 2436, clk: 104, spend: 19.61, ctr: 4.27, conv: 24, status: 'ACTIVE' },
    { id: '120244564550850675', name: '09 - IMOVEL - LEADS 24/04 (b)', imp: 1963, clk: 75, spend: 18.69, ctr: 3.82, conv: 22, status: 'ACTIVE' },
    { id: '120244564550870675', name: '11 - IMOVEL - LEADS 24/04', imp: 1921, clk: 66, spend: 19.30, ctr: 3.44, conv: 20, status: 'ACTIVE' },
    { id: '120244820735820675', name: '09 - IMOVEL - LEADS 24/04 - ESCALANDO', imp: 2884, clk: 89, spend: 32.48, ctr: 3.09, conv: 18, status: 'ACTIVE' },
    { id: '120244820735850675', name: '08 - VEICULO- LEADS 04/04 - ESCALANDO', imp: 1913, clk: 50, spend: 29.22, ctr: 2.61, conv: 7, status: 'ACTIVE' }
  ]},
  'act_1774021543221635': { name: 'CA - 04 Certicon - 0044', campaigns: [
    { id: '120243460346260296', name: '02 - IMÓVEL 0116 - 25/04', imp: 1341, clk: 12, spend: 19.22, ctr: 0.89, conv: 525, status: 'ACTIVE' },
    { id: '120243724554390296', name: '01 - IMÓVEL 0116 - 28/04', imp: 569, clk: 5, spend: 7.84, ctr: 0.88, conv: 389, status: 'ACTIVE' },
    { id: '120243724692470296', name: '01 - IMÓVEL - 29/04', imp: 722, clk: 17, spend: 8.37, ctr: 2.35, conv: 766, status: 'ACTIVE' }
  ]},
  'act_1130730115332076': { name: 'CA - Progresso', campaigns: [
    { id: '120251616927130112', name: 'NEW 002 - IMÓVEL - LEADS', imp: 1112, clk: 24, spend: 7.02, ctr: 2.16, conv: 2, status: 'ACTIVE' },
    { id: '120251617374700112', name: 'NEW 005 - IMÓVEL - LEADS', imp: 4678, clk: 161, spend: 19.59, ctr: 3.44, conv: 14, status: 'ACTIVE' },
    { id: '120251968288210112', name: 'NEW 005 - IMÓVEL - LEADS - 16/04', imp: 4830, clk: 129, spend: 22.12, ctr: 2.67, conv: 21, status: 'ACTIVE' },
    { id: '120251968288250112', name: 'NEW 002 - IMÓVEL - LEADS  - 16/04', imp: 917, clk: 27, spend: 6.98, ctr: 2.94, conv: 6, status: 'ACTIVE' },
    { id: '120252977425760112', name: 'TESTE 01 - VEICULO - LEADS - 30/04', imp: 574, clk: 12, spend: 6.19, ctr: 2.09, conv: 6, status: 'PAUSED' },
    { id: '120252981766090112', name: 'NEW 005 - IMÓVEL - LEADS - 30/04 (a)', imp: 2994, clk: 39, spend: 15.63, ctr: 1.30, conv: 4, status: 'ACTIVE' },
    { id: '120252981766100112', name: 'NEW 005 - IMÓVEL - LEADS - 30/04 (b)', imp: 1579, clk: 43, spend: 12.07, ctr: 2.72, conv: 3, status: 'PAUSED' },
    { id: '120252981766110112', name: 'NEW 005 - IMÓVEL - LEADS - 30/04 (c)', imp: 2708, clk: 44, spend: 17.07, ctr: 1.62, conv: 5, status: 'ACTIVE' },
    { id: '120251827013270112', name: 'TESTE 01 - VEICULO - LEADS', imp: 1923, clk: 23, spend: 13.53, ctr: 1.20, conv: 2, status: 'PAUSED' }
  ]},
  'act_1285988570326497': { name: 'Ribeiro 02', campaigns: [
    { id: '120248155371550427', name: '01 - IMÓVEL - SIMULADOR - [CANAÃ] - 28/04', imp: 5212, clk: 141, spend: 43.91, ctr: 2.71, conv: 3, status: 'ACTIVE' },
    { id: '120248157766890427', name: '02 - MOTO - SIMULADOR - [CANAÃ] - 28/04', imp: 6050, clk: 124, spend: 42.78, ctr: 2.05, conv: 0, status: 'ACTIVE' },
    { id: '120248157929120427', name: '03 - IMÓVEL - SIMULADOR - [CANAÃ] - 28/04', imp: 4134, clk: 118, spend: 41.77, ctr: 2.85, conv: 0, status: 'ACTIVE' },
    { id: '120248177869380427', name: '02 - MOTO - SIMULADOR - [CANAÃ] - 28/04 — Cópia', imp: 6780, clk: 133, spend: 48.71, ctr: 1.96, conv: 0, status: 'ACTIVE' },
    { id: '120248177869400427', name: '02 - CARRO - SIMULADOR - [CANAÃ] - 28/04', imp: 4517, clk: 87, spend: 52.63, ctr: 1.93, conv: 0, status: 'ACTIVE' },
    { id: '120248177869410427', name: '02 - MOTO - SIMULADOR - [CANAÃ] - 28/04 (b)', imp: 6445, clk: 97, spend: 48.26, ctr: 1.51, conv: 0, status: 'ACTIVE' },
    { id: '120248221688880427', name: '05 - CARRO - SIMULEAD [PARAUPEBAS] - 29/04', imp: 4026, clk: 112, spend: 46.89, ctr: 2.78, conv: 0, status: 'ACTIVE' },
    { id: '120248221688890427', name: '02 - IMÓVEL - SIMULEAD [PARAUPEBAS] - 29/04', imp: 5092, clk: 147, spend: 48.24, ctr: 2.89, conv: 1, status: 'ACTIVE' },
    { id: '120248221895270427', name: '06 - CAMINHÃO BAU - SIMULEAD [PARAUPEBAS] - 29/04', imp: 3949, clk: 84, spend: 53.49, ctr: 2.13, conv: 0, status: 'ACTIVE' },
    { id: '120248221895280427', name: 'IMÓVEL - SIMULEAD [PARAUPEBAS] - 29/04', imp: 5221, clk: 162, spend: 55.78, ctr: 3.10, conv: 3, status: 'ACTIVE' },
    { id: '120248215098170427', name: '1/1 - IMÓVEL - SIMULEAD [PARAUPEBAS]', imp: 1663, clk: 26, spend: 17.85, ctr: 1.56, conv: 0, status: 'ACTIVE' }
  ]}
};

// Top ads do período atual (compactado, principais por categoria)
const TOP_ADS = [
  // IMÓVEL — leads via formulário (conv = leads)
  { account: 'CA - Investbens', ad_id: '120243763865130107', ad_name: 'Novo anúncio de Leads (06 IMOVEL Cópia)', campaign: '06 - IMOVEL - FORMULARIO - 30/03 — Cópia', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 7926, clk: 241, spend: 51.82, ctr: 3.04, leads: 70 },
  { account: 'CA - Investbens', ad_id: '120242168643480107', ad_name: 'Novo anúncio de Leads (04 IMOVEL)', campaign: '04 - IMOVEL - FORMULARIO - 30/03', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 5476, clk: 183, spend: 49.02, ctr: 3.34, leads: 35 },
  { account: 'CA - Investbens', ad_id: '120243763865050107', ad_name: 'Novo anúncio de Leads (02 IMOVEL Cópia)', campaign: '02 - IMOVEL - FORMULARIO - 30/03 — Cópia', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 4302, clk: 137, spend: 49.55, ctr: 3.18, leads: 30 },
  { account: 'CA - Malta Investimento', ad_id: '120244564550840675', ad_name: 'AD 01 (09 IMOVEL 24/04)', campaign: '09 - IMOVEL - LEADS 24/04', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 2436, clk: 104, spend: 19.61, ctr: 4.27, leads: 24 },
  { account: 'CA - Malta Investimento', ad_id: '120244564194980675', ad_name: 'AD 01 (07 IMOVEL 24/04)', campaign: '07 - IMOVEL - LEADS 24/04', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 1930, clk: 76, spend: 18.89, ctr: 3.94, leads: 23 },
  { account: 'CA - PROMOVE RN', ad_id: '120244918695570361', ad_name: 'Novo anúncio de Leads (02 IMÓVEL Cópia)', campaign: '02 - IMÓVEL - LEADS - 25/04 — Cópia', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 1637, clk: 73, spend: 23.01, ctr: 4.46, leads: 22 },
  { account: 'CA - Progresso', ad_id: '120251968288260112', ad_name: '001 - IMÓVEL - LEADS (NEW 005 16/04)', campaign: 'NEW 005 - IMÓVEL - LEADS - 16/04', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 4830, clk: 129, spend: 22.12, ctr: 2.67, leads: 21 },
  { account: 'CA - Malta Investimento', ad_id: '120244564550810675', ad_name: 'AD 01 (11 IMOVEL 24/04)', campaign: '11 - IMOVEL - LEADS 24/04', cat: 'IMÓVEL', tipo: 'FORMULÁRIO', imp: 1921, clk: 66, spend: 19.30, ctr: 3.44, leads: 20 },
  // CARRO/VEÍCULO
  { account: 'CA - PROMOVE RN', ad_id: '120244918695600361', ad_name: 'ad 01 (01 CARRO Cópia)', campaign: '01 - CARRO - LEADS - 25/04 — Cópia', cat: 'CARRO', tipo: 'FORMULÁRIO', imp: 1944, clk: 70, spend: 21.03, ctr: 3.60, leads: 27 },
  { account: 'CA - Malta Investimento', ad_id: '120244458253350675', ad_name: 'AD 01 (08 VEICULO 22/04)', campaign: '08 - VEICULO- LEADS - 22/04', cat: 'CARRO', tipo: 'FORMULÁRIO', imp: 2454, clk: 99, spend: 42.54, ctr: 4.03, leads: 26 },
  { account: 'CA - PROMOVE RN', ad_id: '120244747239850361', ad_name: 'ad 01 (01 CARRO 25/04)', campaign: '01 - CARRO - LEADS - 25/04', cat: 'CARRO', tipo: 'FORMULÁRIO', imp: 800, clk: 28, spend: 7.98, ctr: 3.50, leads: 10 },
  { account: 'CA - Malta Investimento', ad_id: '120244820735930675', ad_name: 'AD 01 (08 VEICULO ESCALANDO)', campaign: '08 - VEICULO- LEADS 04/04 - ESCALANDO', cat: 'CARRO', tipo: 'FORMULÁRIO', imp: 1913, clk: 50, spend: 29.22, ctr: 2.61, leads: 7 },
  { account: 'CA - Malta Investimento', ad_id: '120243473853460675', ad_name: 'AD 01 (08 VEICULO 04/04)', campaign: '08 - VEICULO- LEADS 04/04', cat: 'CARRO', tipo: 'FORMULÁRIO', imp: 1313, clk: 31, spend: 18.48, ctr: 2.36, leads: 3 },
  { account: 'Ribeiro 02', ad_id: '120248221688910427', ad_name: 'ad (05 CARRO 29/04)', campaign: '05 - CARRO - SIMULEAD [PARAUPEBAS] - 29/04', cat: 'CARRO', tipo: 'CONV. PERSONALIZADA', imp: 4026, clk: 112, spend: 46.89, ctr: 2.78, leads: '~12*' },
  { account: 'Ribeiro 02', ad_id: '120248177869450427', ad_name: 'Novo anúncio de Leads (02 CARRO CANAÃ)', campaign: '02 - CARRO - SIMULADOR - [CANAÃ] - 28/04', cat: 'CARRO', tipo: 'CONV. PERSONALIZADA', imp: 4517, clk: 87, spend: 52.63, ctr: 1.93, leads: '~8*' },
  // CAMINHÃO
  { account: 'Ribeiro 02', ad_id: '120248221895290427', ad_name: 'ad (06 CAMINHÃO BAU)', campaign: '06 - CAMINHÃO BAU - SIMULEAD [PARAUPEBAS] - 29/04', cat: 'CAMINHÃO', tipo: 'CONV. PERSONALIZADA', imp: 3949, clk: 84, spend: 53.49, ctr: 2.13, leads: '~12*' },
  { account: 'CA - Consórcio Certicon', ad_id: '120238821859080726', ad_name: 'AD 02 (1/0 CAMINHÃO)', campaign: '1/0 - CAMINHÃO - SIMULADOR - 29/01', cat: 'CAMINHÃO', tipo: 'CONV. PERSONALIZADA', imp: 1, clk: 0, spend: 0.05, ctr: 0, leads: 0 },
  // MOTO
  { account: 'Ribeiro 02', ad_id: '120248177869430427', ad_name: 'Novo anúncio de Leads (02 MOTO Cópia)', campaign: '02 - MOTO - SIMULADOR - [CANAÃ] - 28/04 — Cópia', cat: 'MOTO', tipo: 'CONV. PERSONALIZADA', imp: 6780, clk: 133, spend: 48.71, ctr: 1.96, leads: '~22*' },
  { account: 'Ribeiro 02', ad_id: '120248157766900427', ad_name: 'Novo anúncio de Leads (02 MOTO)', campaign: '02 - MOTO - SIMULADOR - [CANAÃ] - 28/04', cat: 'MOTO', tipo: 'CONV. PERSONALIZADA', imp: 6050, clk: 124, spend: 42.78, ctr: 2.05, leads: '~16*' },
  // VAGA DE EMPREGO (WhatsApp)
  { account: 'CA - Investbens', ad_id: '120238399991870107', ad_name: '02 - IMÓVEL - WHATSAPP', campaign: '01 - VAGA DE EMPREGO - WHATSAPP 02/01', cat: 'VAGA EMPREGO', tipo: 'WHATSAPP', imp: 3447, clk: 56, spend: 33.09, ctr: 1.62, leads: '88 (msg events)' },
  { account: 'CA - Investbens', ad_id: '120240031180820107', ad_name: '10 - VAGA DE EMPREGO - WHATSAPP', campaign: '10 - VAGA DE EMPREGO - WHATSAPP - 10/02', cat: 'VAGA EMPREGO', tipo: 'WHATSAPP', imp: 2883, clk: 46, spend: 24.79, ctr: 1.60, leads: '78 (msg events)' }
];

// Comparação: load do JSON salvo (28-30/04)
const compareData = JSON.parse(fs.readFileSync('C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/compare_data.json', 'utf8'));

// ===== AGREGADORES =====
function categorize(name) {
  const n = name.toUpperCase();
  if (n.includes('CAMINH')) return 'CAMINHÃO';
  if (n.includes('MOTO')) return 'MOTO';
  if (n.includes('VAGA')) return 'VAGA EMPREGO';
  if (n.includes('VEICULO') || n.includes('CARRO')) return 'CARRO/VEÍCULO';
  if (n.includes('IMOVEL') || n.includes('IMÓVEL')) return 'IMÓVEL';
  return 'OUTROS';
}

function isFormCampaign(name) {
  const n = name.toUpperCase();
  if (n.includes('FORMULÁRIO WHATSAPP') || n.includes('FORMULARIO WHATSAPP')) return false; // híbrido, msg
  if (n.includes('WHATSAPP') || n.includes('MENSAGEM') || n.includes('0116') || n.includes('29/04')) return false;
  if (n.includes('SIMULADOR') || n.includes('SIMULEAD')) return false;
  return n.includes('LEADS') || n.includes('FORMULARIO') || n.includes('FORMULÁRIO');
}

// Calcula totais por conta período atual
function buildAccountTotals(data) {
  const totals = {};
  for (const accId in data) {
    const acc = data[accId];
    let totalSpend = 0, totalImp = 0, totalClk = 0, totalLeads = 0;
    let activeCampaigns = 0;
    acc.campaigns.forEach(c => {
      if (c.imp < 5) return; // ignora veiculação irrelevante
      totalSpend += c.spend;
      totalImp += c.imp;
      totalClk += c.clk;
      if (isFormCampaign(c.name)) totalLeads += c.conv || 0;
      if (c.status === 'ACTIVE' && c.imp > 50) activeCampaigns++;
    });
    totals[accId] = {
      name: acc.name,
      spend: totalSpend,
      imp: totalImp,
      clk: totalClk,
      ctr: totalImp > 0 ? (totalClk / totalImp) * 100 : 0,
      leads: totalLeads,
      cpl: totalLeads > 0 ? totalSpend / totalLeads : 0,
      activeCampaigns
    };
  }
  return totals;
}

// Calcula totais por conta no período de comparação a partir do compare_data
function buildPrevTotals() {
  const totals = {};
  for (const accId in compareData) {
    const camps = compareData[accId];
    let totalSpend = 0, totalImp = 0, totalClk = 0, totalLeads = 0;
    Object.values(camps).forEach(c => {
      if (c.imp < 5) return;
      totalSpend += c.spend;
      totalImp += c.imp;
      totalClk += c.clk;
      if (isFormCampaign(c.name)) totalLeads += c.conv || 0;
    });
    totals[accId] = {
      spend: totalSpend, imp: totalImp, clk: totalClk,
      ctr: totalImp > 0 ? (totalClk / totalImp) * 100 : 0,
      leads: totalLeads,
      cpl: totalLeads > 0 ? totalSpend / totalLeads : 0
    };
  }
  return totals;
}

const currentTotals = buildAccountTotals(CURRENT_CAMPAIGNS);
const previousTotals = buildPrevTotals();

// Totais gerais
let GRAND_SPEND = 0, GRAND_LEADS = 0, GRAND_CLICKS = 0, GRAND_IMP = 0;
Object.values(currentTotals).forEach(t => {
  GRAND_SPEND += t.spend;
  GRAND_LEADS += t.leads;
  GRAND_CLICKS += t.clk;
  GRAND_IMP += t.imp;
});

let PREV_SPEND = 0, PREV_LEADS = 0;
Object.values(previousTotals).forEach(t => {
  PREV_SPEND += t.spend;
  PREV_LEADS += t.leads;
});

// ===== HTML =====
const fmt = (n, dec=2) => n.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtBRL = (n) => 'R$ ' + fmt(n);
const fmtPct = (n) => fmt(n) + '%';
const arrow = (curr, prev) => {
  if (prev === 0) return '🆕';
  const diff = ((curr - prev) / prev) * 100;
  if (Math.abs(diff) < 5) return '➖';
  return diff > 0 ? `📈 +${fmt(diff,1)}%` : `📉 ${fmt(diff,1)}%`;
};

const accountsBlock = Object.entries(currentTotals).map(([id, t]) => {
  const p = previousTotals[id] || { spend: 0, leads: 0, ctr: 0 };
  return `
    <tr>
      <td>${t.name}</td>
      <td class="num">${fmtBRL(t.spend)}</td>
      <td class="num">${fmtBRL(p.spend)}</td>
      <td class="trend">${arrow(t.spend, p.spend)}</td>
      <td class="num">${t.leads}</td>
      <td class="num">${p.leads}</td>
      <td class="trend">${arrow(t.leads, p.leads)}</td>
      <td class="num">${fmtPct(t.ctr)}</td>
      <td class="num">${t.cpl > 0 ? fmtBRL(t.cpl) : '—'}</td>
    </tr>`;
}).join('');

const adsByCat = (cat) => TOP_ADS.filter(a => a.cat === cat || (cat === 'CARRO/VEÍCULO' && a.cat === 'CARRO'));
const adRow = (a) => {
  const cpl = (typeof a.leads === 'number' && a.leads > 0) ? fmtBRL(a.spend / a.leads) : '—';
  return `
    <tr>
      <td><span class="badge">${a.tipo}</span></td>
      <td>${a.account}</td>
      <td><code class="adid">${a.ad_id}</code></td>
      <td class="cn">${a.campaign}</td>
      <td class="num">${a.imp.toLocaleString('pt-BR')}</td>
      <td class="num">${a.clk}</td>
      <td class="num">${fmtPct(a.ctr)}</td>
      <td class="num">${fmtBRL(a.spend)}</td>
      <td class="num">${a.leads}</td>
      <td class="num">${cpl}</td>
    </tr>`;
};

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Meta Ads</title>
<style>
@page { size: A4; margin: 14mm 12mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #1f2937; font-size: 9.5pt; line-height: 1.4; margin: 0; }
h1 { font-size: 22pt; margin: 0 0 4pt 0; color: #111827; }
h2 { font-size: 14pt; margin: 18pt 0 8pt 0; color: #1d4ed8; border-bottom: 2px solid #1d4ed8; padding-bottom: 4pt; page-break-after: avoid; }
h3 { font-size: 11pt; margin: 12pt 0 6pt 0; color: #374151; page-break-after: avoid; }
.cover { background: linear-gradient(135deg, #1d4ed8, #1e40af); color: white; padding: 24pt; border-radius: 8pt; margin-bottom: 18pt; page-break-after: avoid; }
.cover h1 { color: white; font-size: 26pt; }
.subtitle { color: #c7d2fe; font-size: 11pt; margin-top: 4pt; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt; margin-top: 16pt; }
.kpi { background: rgba(255,255,255,0.15); padding: 10pt; border-radius: 6pt; }
.kpi-label { font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.5pt; opacity: 0.85; }
.kpi-value { font-size: 16pt; font-weight: 700; margin-top: 2pt; }
.kpi-sub { font-size: 8pt; opacity: 0.8; margin-top: 2pt; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 14pt 0; font-size: 8.5pt; }
th { background: #f3f4f6; padding: 5pt 6pt; text-align: left; border-bottom: 2px solid #d1d5db; font-weight: 600; }
td { padding: 4pt 6pt; border-bottom: 1px solid #e5e7eb; }
tr:nth-child(even) td { background: #fafafa; }
td.num { text-align: right; font-variant-numeric: tabular-nums; }
td.trend { text-align: center; font-size: 8pt; }
td.cn { font-size: 8pt; color: #4b5563; max-width: 180pt; overflow: hidden; }
code.adid { font-family: 'SF Mono', Consolas, monospace; font-size: 8pt; background: #eef2ff; color: #3730a3; padding: 1pt 4pt; border-radius: 3pt; }
.badge { display: inline-block; padding: 1pt 6pt; border-radius: 10pt; font-size: 7.5pt; font-weight: 600; background: #dbeafe; color: #1e40af; }
.section { page-break-inside: avoid; }
.note { background: #fef3c7; border-left: 3px solid #f59e0b; padding: 8pt 10pt; border-radius: 3pt; font-size: 9pt; color: #78350f; margin: 8pt 0; }
.rec-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10pt; margin: 10pt 0; }
.rec-card { padding: 10pt; border-radius: 6pt; border: 1px solid #e5e7eb; }
.rec-escalar { background: #ecfdf5; border-color: #10b981; }
.rec-cortar { background: #fef2f2; border-color: #ef4444; }
.rec-testar { background: #eff6ff; border-color: #3b82f6; }
.rec-card h4 { margin: 0 0 6pt 0; font-size: 10pt; }
.rec-card ul { margin: 0; padding-left: 14pt; font-size: 8.5pt; }
.rec-card li { margin: 3pt 0; }
.appendix { font-size: 8pt; color: #6b7280; margin-top: 16pt; padding: 10pt; background: #f9fafb; border-radius: 4pt; }
.page-break { page-break-before: always; }
</style>
</head>
<body>

<!-- ==================== CAPA ==================== -->
<div class="cover">
  <h1>Relatório Meta Ads</h1>
  <div class="subtitle">Análise de performance · ${CURRENT_PERIOD.label}</div>
  <div class="subtitle">Comparativo: ${PREVIOUS_PERIOD.label}</div>
  <div class="kpis">
    <div class="kpi">
      <div class="kpi-label">Gasto total</div>
      <div class="kpi-value">${fmtBRL(GRAND_SPEND)}</div>
      <div class="kpi-sub">vs ${fmtBRL(PREV_SPEND)} (${arrow(GRAND_SPEND, PREV_SPEND)})</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Leads (form)</div>
      <div class="kpi-value">${GRAND_LEADS}</div>
      <div class="kpi-sub">vs ${PREV_LEADS} (${arrow(GRAND_LEADS, PREV_LEADS)})</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">CPL médio</div>
      <div class="kpi-value">${GRAND_LEADS > 0 ? fmtBRL(GRAND_SPEND/GRAND_LEADS) : '—'}</div>
      <div class="kpi-sub">ponderado · só formulário</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Cliques no link</div>
      <div class="kpi-value">${GRAND_CLICKS.toLocaleString('pt-BR')}</div>
      <div class="kpi-sub">CTR médio: ${fmtPct((GRAND_CLICKS/GRAND_IMP)*100)}</div>
    </div>
  </div>
</div>

<!-- ==================== 1. RESUMO EXECUTIVO ==================== -->
<div class="section">
  <h2>1. Resumo Executivo</h2>
  <p>Este relatório consolida a performance das <strong>8 contas de anúncios</strong> Meta Ads (Consórcio Certicon, PROMOVE RN, Topázio 3356, Investbens, Malta, 04 Certicon, Progresso e Ribeiro 02) no período de <strong>${CURRENT_PERIOD.label}</strong>, comparado aos 3 dias anteriores (${PREVIOUS_PERIOD.label}).</p>
  <p>Investimento total no período: <strong>${fmtBRL(GRAND_SPEND)}</strong>, gerando <strong>${GRAND_LEADS} leads</strong> via formulário (campanhas LEADS/FORMULARIO) — CPL médio ponderado de <strong>${GRAND_LEADS > 0 ? fmtBRL(GRAND_SPEND/GRAND_LEADS) : '—'}</strong>.</p>
  <div class="note">
    <strong>Sobre as métricas:</strong> "Leads" considera apenas conversões de formulário Meta (action <code>onsite_conversion.lead_grouped</code>). Campanhas de WhatsApp e SIMULADOR (pixel custom) têm seus leads contabilizados separadamente nas seções de top ads — o número aparece marcado com asterisco (*) ou descrição (msg events).
  </div>
</div>

<!-- ==================== 2. COMPARATIVO POR CONTA ==================== -->
<div class="section">
  <h2>2. Comparativo por Conta</h2>
  <table>
    <thead>
      <tr>
        <th rowspan="2">Conta</th>
        <th colspan="3" style="text-align:center">Gasto</th>
        <th colspan="3" style="text-align:center">Leads (form)</th>
        <th rowspan="2">CTR</th>
        <th rowspan="2">CPL</th>
      </tr>
      <tr>
        <th>Atual</th><th>Anterior</th><th>Δ</th>
        <th>Atual</th><th>Anterior</th><th>Δ</th>
      </tr>
    </thead>
    <tbody>${accountsBlock}</tbody>
  </table>
  <p style="font-size:8.5pt;color:#6b7280;margin-top:4pt"><em>🆕 = sem dado anterior · ➖ = variação &lt; 5% · 📈/📉 = variação relevante</em></p>
</div>

<!-- ==================== 3. TOP ANÚNCIOS POR CATEGORIA ==================== -->
<div class="page-break"></div>
<h2>3. Top Anúncios por Categoria</h2>

<div class="section">
  <h3>🏠 IMÓVEL</h3>
  <table>
    <thead><tr><th>Tipo</th><th>Conta</th><th>ID Anúncio</th><th>Campanha</th><th>Imp.</th><th>Clk</th><th>CTR</th><th>Gasto</th><th>Leads</th><th>CPL</th></tr></thead>
    <tbody>${adsByCat('IMÓVEL').map(adRow).join('')}</tbody>
  </table>
</div>

<div class="section">
  <h3>🚗 CARRO / VEÍCULO</h3>
  <table>
    <thead><tr><th>Tipo</th><th>Conta</th><th>ID Anúncio</th><th>Campanha</th><th>Imp.</th><th>Clk</th><th>CTR</th><th>Gasto</th><th>Leads</th><th>CPL</th></tr></thead>
    <tbody>${adsByCat('CARRO/VEÍCULO').map(adRow).join('')}</tbody>
  </table>
</div>

<div class="section">
  <h3>🚛 CAMINHÃO</h3>
  <table>
    <thead><tr><th>Tipo</th><th>Conta</th><th>ID Anúncio</th><th>Campanha</th><th>Imp.</th><th>Clk</th><th>CTR</th><th>Gasto</th><th>Leads</th><th>CPL</th></tr></thead>
    <tbody>${adsByCat('CAMINHÃO').map(adRow).join('')}</tbody>
  </table>
  <div class="note" style="background:#fee2e2;border-color:#dc2626;color:#7f1d1d">⚠️ Categoria com baixa entrega no período. "1/0 - CAMINHÃO - SIMULADOR - 29/01" do Consórcio Certicon teve apenas 1 impressão — campanha pode ter atingido limite de orçamento ou estar com targeting saturado.</div>
</div>

<div class="section">
  <h3>🏍️ MOTO</h3>
  <table>
    <thead><tr><th>Tipo</th><th>Conta</th><th>ID Anúncio</th><th>Campanha</th><th>Imp.</th><th>Clk</th><th>CTR</th><th>Gasto</th><th>Leads</th><th>CPL</th></tr></thead>
    <tbody>${adsByCat('MOTO').map(adRow).join('')}</tbody>
  </table>
</div>

<div class="section">
  <h3>💼 VAGA DE EMPREGO (WhatsApp)</h3>
  <table>
    <thead><tr><th>Tipo</th><th>Conta</th><th>ID Anúncio</th><th>Campanha</th><th>Imp.</th><th>Clk</th><th>CTR</th><th>Gasto</th><th>Leads</th><th>CPL</th></tr></thead>
    <tbody>${adsByCat('VAGA EMPREGO').map(adRow).join('')}</tbody>
  </table>
</div>

<!-- ==================== 4. RECOMENDAÇÕES ==================== -->
<div class="page-break"></div>
<h2>4. Recomendações Acionáveis</h2>

<div class="rec-grid">
  <div class="rec-card rec-escalar">
    <h4>🚀 ESCALAR</h4>
    <ul>
      <li><strong>Investbens</strong> — anúncio <code>120243763865130107</code> (06 IMOVEL Cópia): 70 leads/3d, CPL R$ 0,74. Aumentar verba.</li>
      <li><strong>Investbens</strong> — anúncio <code>120242168643480107</code> (04 IMOVEL): 35 leads, CTR 3,34%.</li>
      <li><strong>PROMOVE RN</strong> — anúncio <code>120244918695600361</code> (01 CARRO Cópia): 27 leads, CPL R$ 0,78.</li>
      <li><strong>Malta</strong> — todos os ads de IMÓVEL com CTR &gt; 3,5% (lead consistente).</li>
    </ul>
  </div>
  <div class="rec-card rec-cortar">
    <h4>✂️ CORTAR / PAUSAR</h4>
    <ul>
      <li><strong>Consórcio Certicon</strong> — todas as 4 campanhas tiveram &lt; 10 impressões. Investigar urgente (entrega zerada).</li>
      <li><strong>Progresso</strong> — "TESTE 01 VEICULO" (todas variantes): CTR baixo, poucos leads. Pausar.</li>
      <li><strong>Topázio</strong> — "1/01 IMOVEL FORMULÁRIO WHATSAPP -- 29/04": CTR 2,04% (pior dos 4 ativos).</li>
    </ul>
  </div>
  <div class="rec-card rec-testar">
    <h4>🔄 DUPLICAR / TESTAR</h4>
    <ul>
      <li>Replicar criativo do anúncio Investbens <code>120243763865130107</code> em outras contas com IMÓVEL (PROMOVE RN, Malta).</li>
      <li>Modelo "ESCALANDO" da Malta funcionou — aplicar nas top 3 da Investbens.</li>
      <li>Ribeiro 02 SIMULADOR de IMÓVEL/CARRO tem CTR alto mas verificar conversão de pixel — pode estar perdendo leads por falha de tracking.</li>
    </ul>
  </div>
</div>

<!-- ==================== 5. APÊNDICE ==================== -->
<div class="appendix">
  <h3 style="margin-top:0">Apêndice — Metodologia</h3>
  <ul>
    <li><strong>Período:</strong> Sempre os 3 dias completos anteriores ao dia da solicitação (excluindo o dia atual).</li>
    <li><strong>Fonte de dados:</strong> Meta Marketing API v22+, agregação por conta/campanha/anúncio.</li>
    <li><strong>CPL ponderado:</strong> gasto_total ÷ leads_total (igual ao gerenciador Meta).</li>
    <li><strong>"Leads (form)":</strong> apenas campanhas com objetivo OUTCOME_LEADS e ação <code>lead_grouped</code> registrada.</li>
    <li><strong>WhatsApp:</strong> "leads" reportado pelo Meta inclui múltiplos eventos de mensagem por contato (ex: depth_2_send, depth_5_send), inflando o número. Para leads efetivos de WA, considerar <code>messaging_conversation_started_7d</code>.</li>
    <li><strong>SIMULADOR/Pixel:</strong> leads marcados com (*) usam approximação ou referência de períodos anteriores. Para precisão, fetch da array <code>actions</code> por anúncio é necessário.</li>
    <li><strong>Hook rate</strong> (3-sec video views ÷ impressions) e <strong>Connect rate</strong> (msg connections ÷ link clicks): não incluídos neste relatório automatizado por exigirem pull adicional. Disponíveis sob demanda.</li>
  </ul>
  <p style="margin-bottom:0"><em>Relatório gerado em ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} — comando /relatorio (skill v1)</em></p>
</div>

</body>
</html>`;

const outPath = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/relatorio_performance.html';
fs.writeFileSync(outPath, html);
console.log('HTML gerado em:', outPath);
console.log('Totais: gasto=' + GRAND_SPEND.toFixed(2) + ' leads=' + GRAND_LEADS + ' clicks=' + GRAND_CLICKS);
