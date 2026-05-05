const fs = require('fs');
const path = require('path');

const TOOL_RESULTS = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/43e23157-67bf-40a4-93b0-86ec9c0017a6/tool-results';
const SEMANA_ATUAL_FILE = path.join(TOOL_RESULTS, 'toolu_017TkyXqqhwg5K3g6qgKnZsq.json');
const SEMANA_RETRASADA_FILE = path.join(TOOL_RESULTS, 'toolu_013PkZ4W2chZVHxfWVtvrzzS.json');

function loadInsights(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const wrapped = JSON.parse(raw);
  return JSON.parse(wrapped[0].text);
}

const atual = loadInsights(SEMANA_ATUAL_FILE);
const retrasada = loadInsights(SEMANA_RETRASADA_FILE);

fs.writeFileSync(__dirname + '/semana_atual.json', JSON.stringify(atual, null, 2));
fs.writeFileSync(__dirname + '/semana_retrasada.json', JSON.stringify(retrasada, null, 2));

// Flatten both periods into ad-level rows
function flatten(data) {
  const rows = [];
  for (const acc of data.results) {
    if (acc.status !== 'success') continue;
    for (const ad of acc.insights) {
      rows.push({
        account_id: acc.account_id,
        account_name: acc.account_name,
        ad_id: ad.ad_id,
        ad_name: ad.ad_name,
        adset_name: ad.adset_name,
        campaign_id: ad.campaign_id,
        campaign_name: ad.campaign_name,
        impressions: ad.impressions || 0,
        clicks: ad.clicks || 0,
        spend: parseFloat(ad.spend || 0),
        conversions: ad.conversions || 0,
        ctr: ad.ctr ? parseFloat(ad.ctr) : (ad.impressions ? (ad.clicks / ad.impressions * 100) : 0),
        cpc: ad.cpc ? parseFloat(ad.cpc) : (ad.clicks ? ad.spend / ad.clicks : 0),
        cpm: ad.cpm ? parseFloat(ad.cpm) : 0,
        reach: ad.reach || 0,
      });
    }
  }
  return rows;
}

const atualRows = flatten(atual);
const retrasadaRows = flatten(retrasada);

console.log('=== Totais ===');
console.log('Semana atual (28/04-04/05):', atualRows.length, 'ads');
console.log('Semana retrasada (21/04-27/04):', retrasadaRows.length, 'ads');

// Categorização
function categorize(name) {
  const n = (name || '').toUpperCase();
  if (n.includes('IMÓVEL') || n.includes('IMOVEL')) return 'IMÓVEL';
  if (n.includes('CAMINHÃO') || n.includes('CAMINHAO')) return 'CAMINHÃO';
  if (n.includes('VEÍCULO') || n.includes('VEICULO') || n.includes('CARRO') || n.includes('STRADA')) return 'VEÍCULO/CARRO';
  if (n.includes('MOTO')) return 'MOTO';
  if (n.includes('VAGA')) return 'VAGA DE EMPREGO';
  return 'OUTROS';
}

function tipoCampanha(name) {
  const n = (name || '').toUpperCase();
  if (n.includes('WHATSAPP')) return 'WHATSAPP';
  if (n.includes('SIMULADOR') || n.includes('SIMULEAD')) return 'CONVERSÃO PERSONALIZADA';
  if (n.includes('FORMULARIO') || n.includes('FORMULÁRIO') || n.includes('LEADS')) return 'FORMULÁRIO';
  if (n.includes('CONTEMPLADO')) return 'CLIENTE CONTEMPLADO';
  return 'OUTROS';
}

function cpl(spend, conv) { return conv > 0 ? spend / conv : null; }

// Index ads by ad_id for matching across periods
const atualMap = Object.fromEntries(atualRows.map(r => [r.ad_id, r]));
const retraMap = Object.fromEntries(retrasadaRows.map(r => [r.ad_id, r]));

// Build comparison rows: ad in current week with optional retrasada match
const comparison = atualRows.map(r => {
  const prev = retraMap[r.ad_id];
  const cur_cpl = cpl(r.spend, r.conversions);
  const prev_cpl = prev ? cpl(prev.spend, prev.conversions) : null;
  const var_conv = prev ? (r.conversions - prev.conversions) : null;
  const var_spend = prev ? (r.spend - prev.spend) : null;
  const var_cpl = (cur_cpl !== null && prev_cpl !== null) ? (cur_cpl - prev_cpl) : null;
  return {
    ...r,
    categoria: categorize(r.campaign_name),
    tipo: tipoCampanha(r.campaign_name),
    cpl: cur_cpl,
    prev_impressions: prev ? prev.impressions : 0,
    prev_clicks: prev ? prev.clicks : 0,
    prev_spend: prev ? prev.spend : 0,
    prev_conversions: prev ? prev.conversions : 0,
    prev_ctr: prev ? prev.ctr : null,
    prev_cpl,
    novo: !prev,
    var_conv,
    var_spend,
    var_cpl,
  };
});

// Save full comparison
fs.writeFileSync(__dirname + '/comparacao.json', JSON.stringify(comparison, null, 2));

// Summary by account
const accSummary = {};
for (const r of comparison) {
  if (!accSummary[r.account_name]) {
    accSummary[r.account_name] = {
      account_name: r.account_name,
      atual_spend: 0, atual_conv: 0, atual_imp: 0, atual_clicks: 0,
      prev_spend: 0, prev_conv: 0, prev_imp: 0, prev_clicks: 0,
      ads_atual: 0, ads_novos: 0,
    };
  }
  const a = accSummary[r.account_name];
  a.atual_spend += r.spend;
  a.atual_conv += r.conversions;
  a.atual_imp += r.impressions;
  a.atual_clicks += r.clicks;
  a.prev_spend += r.prev_spend;
  a.prev_conv += r.prev_conversions;
  a.prev_imp += r.prev_impressions;
  a.prev_clicks += r.prev_clicks;
  a.ads_atual += 1;
  if (r.novo) a.ads_novos += 1;
}

// Add ads from retrasada that didn't run this week
const adsCessados = retrasadaRows.filter(r => !atualMap[r.ad_id]);

console.log('\n=== Resumo por conta ===');
for (const a of Object.values(accSummary)) {
  const cpl_atual = a.atual_conv > 0 ? a.atual_spend / a.atual_conv : null;
  const cpl_prev = a.prev_conv > 0 ? a.prev_spend / a.prev_conv : null;
  console.log(`${a.account_name}: gasto R$${a.atual_spend.toFixed(2)} (era R$${a.prev_spend.toFixed(2)}) | conv ${a.atual_conv} (era ${a.prev_conv}) | CPL ${cpl_atual?.toFixed(2) ?? '-'} (era ${cpl_prev?.toFixed(2) ?? '-'})`);
}

fs.writeFileSync(__dirname + '/resumo_contas.json', JSON.stringify(Object.values(accSummary), null, 2));
fs.writeFileSync(__dirname + '/ads_cessados.json', JSON.stringify(adsCessados, null, 2));

// Top performers:
// (a) lowest CPL with conversions >= 5 in atual
// (b) biggest improvement (CPL drop or conv increase)
// (c) novos ads que estrearam bem

// Considerando que para WHATSAPP "conversions" é mensagens (inflado), separamos análise por tipo
const byTipo = {};
for (const r of comparison) {
  if (!byTipo[r.tipo]) byTipo[r.tipo] = [];
  byTipo[r.tipo].push(r);
}

const topPerformers = {
  por_cpl_baixo: comparison
    .filter(r => r.conversions >= 5 && r.cpl !== null && r.tipo !== 'WHATSAPP')
    .sort((a, b) => a.cpl - b.cpl)
    .slice(0, 15),
  whatsapp_top: comparison
    .filter(r => r.tipo === 'WHATSAPP' && r.conversions >= 50)
    .sort((a, b) => a.cpl - b.cpl)
    .slice(0, 10),
  maior_melhora_conv: comparison
    .filter(r => r.var_conv !== null && r.var_conv > 0 && r.conversions >= 5)
    .sort((a, b) => b.var_conv - a.var_conv)
    .slice(0, 10),
  maior_queda_cpl: comparison
    .filter(r => r.var_cpl !== null && r.var_cpl < 0 && r.conversions >= 5)
    .sort((a, b) => a.var_cpl - b.var_cpl)
    .slice(0, 10),
  novos_de_destaque: comparison
    .filter(r => r.novo && r.conversions >= 5 && r.cpl !== null)
    .sort((a, b) => a.cpl - b.cpl)
    .slice(0, 15),
  ads_pioraram: comparison
    .filter(r => r.var_cpl !== null && r.var_cpl > 0 && r.prev_conversions >= 5)
    .sort((a, b) => b.var_cpl - a.var_cpl)
    .slice(0, 10),
  baixa_perf_cortar: comparison
    .filter(r => r.spend >= 10 && r.conversions === 0)
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 15),
};

fs.writeFileSync(__dirname + '/top_performers.json', JSON.stringify(topPerformers, null, 2));

console.log('\n=== Top 5 CPL baixo (não-WhatsApp) ===');
for (const r of topPerformers.por_cpl_baixo.slice(0, 5)) {
  console.log(`R$${r.cpl.toFixed(2)} | ${r.conversions} conv | R$${r.spend.toFixed(2)} | ${r.account_name} | ${r.campaign_name}`);
}

console.log('\n=== Top 5 maior queda de CPL ===');
for (const r of topPerformers.maior_queda_cpl.slice(0, 5)) {
  console.log(`R$${r.prev_cpl.toFixed(2)} → R$${r.cpl.toFixed(2)} | conv ${r.prev_conversions}→${r.conversions} | ${r.account_name} | ${r.campaign_name}`);
}

console.log('\n=== Top 5 maior crescimento conv ===');
for (const r of topPerformers.maior_melhora_conv.slice(0, 5)) {
  console.log(`+${r.var_conv} conv (${r.prev_conversions}→${r.conversions}) | ${r.account_name} | ${r.campaign_name}`);
}

console.log('\n=== Top 5 novos ads de destaque ===');
for (const r of topPerformers.novos_de_destaque.slice(0, 5)) {
  console.log(`R$${r.cpl.toFixed(2)} CPL | ${r.conversions} conv | ${r.account_name} | ${r.campaign_name}`);
}

console.log('\n=== Top 5 sem leads (cortar) ===');
for (const r of topPerformers.baixa_perf_cortar.slice(0, 5)) {
  console.log(`R$${r.spend.toFixed(2)} sem conv | ${r.account_name} | ${r.campaign_name}`);
}

console.log('\nArquivos salvos em relatorios/');
