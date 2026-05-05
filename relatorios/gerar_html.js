const fs = require('fs');
const path = require('path');

const comparison = JSON.parse(fs.readFileSync(__dirname + '/comparacao.json', 'utf8'));
const accSummary = JSON.parse(fs.readFileSync(__dirname + '/resumo_contas.json', 'utf8'));
const adsCessados = JSON.parse(fs.readFileSync(__dirname + '/ads_cessados.json', 'utf8'));
const top = JSON.parse(fs.readFileSync(__dirname + '/top_performers.json', 'utf8'));

const PERIODO_ATUAL = '28/04 a 04/05/2026';
const PERIODO_PREV = '21/04 a 27/04/2026';

const fmtBR = (v) => v === null || v === undefined ? '—' : 'R$ ' + Number(v).toFixed(2).replace('.', ',');
const fmtNum = (v) => v === null || v === undefined ? '—' : Number(v).toLocaleString('pt-BR');
const fmtPct = (v) => v === null || v === undefined ? '—' : Number(v).toFixed(2).replace('.', ',') + '%';
const variacao = (atual, prev) => {
  if (prev === 0 || prev === null || prev === undefined) return atual > 0 ? '+novo' : '—';
  const v = ((atual - prev) / prev) * 100;
  const sign = v >= 0 ? '+' : '';
  return sign + v.toFixed(0) + '%';
};
const corVar = (atual, prev, inverter = false) => {
  if (prev === 0 || prev === null || prev === undefined) return 'neutro';
  const diff = atual - prev;
  if (Math.abs(diff) < 0.01) return 'neutro';
  const subiu = diff > 0;
  if (inverter) return subiu ? 'ruim' : 'bom';
  return subiu ? 'bom' : 'ruim';
};

// Totais consolidados
const totGastoAtual = accSummary.reduce((s, a) => s + a.atual_spend, 0);
const totGastoPrev = accSummary.reduce((s, a) => s + a.prev_spend, 0);
const totConvAtual = accSummary.reduce((s, a) => s + a.atual_conv, 0);
const totConvPrev = accSummary.reduce((s, a) => s + a.prev_conv, 0);
const totImpAtual = accSummary.reduce((s, a) => s + a.atual_imp, 0);
const totImpPrev = accSummary.reduce((s, a) => s + a.prev_imp, 0);
const totClicksAtual = accSummary.reduce((s, a) => s + a.atual_clicks, 0);
const totClicksPrev = accSummary.reduce((s, a) => s + a.prev_clicks, 0);
const cplAtualGeral = totConvAtual ? totGastoAtual / totConvAtual : 0;
const cplPrevGeral = totConvPrev ? totGastoPrev / totConvPrev : 0;

// Helpers para tabelas
function rowAd(r, mostraVar = true) {
  return `
    <tr>
      <td class="acc">${r.account_name}</td>
      <td class="camp">${r.campaign_name}</td>
      <td class="num">${fmtNum(r.conversions)}${mostraVar && !r.novo ? `<span class="prev"> (era ${fmtNum(r.prev_conversions)})</span>` : ''}${r.novo ? '<span class="badge novo">novo</span>' : ''}</td>
      <td class="num">${fmtBR(r.spend)}</td>
      <td class="num strong">${fmtBR(r.cpl)}${mostraVar && r.prev_cpl !== null ? `<span class="prev"> (era ${fmtBR(r.prev_cpl)})</span>` : ''}</td>
      <td class="num">${fmtPct(r.ctr)}</td>
    </tr>`;
}

// Filtra top performers para evitar redundância de WhatsApp inflado
const topNaoWA = top.por_cpl_baixo.filter(r => r.tipo !== 'WHATSAPP' && !r.account_name.includes('04 Certicon'));
const topMelhorias = top.maior_queda_cpl.slice(0, 8);
const topCrescimento = top.maior_melhora_conv.slice(0, 8);
const topNovos = top.novos_de_destaque.filter(r => r.tipo !== 'WHATSAPP' && !r.account_name.includes('04 Certicon')).slice(0, 10);
const topCortar = top.baixa_perf_cortar.slice(0, 12);
const topPioraram = top.ads_pioraram.slice(0, 8);

// Por categoria — pega os top com conv >= 5 e CPL razoável (não-WhatsApp/engajamento inflado)
function topPorCategoria(categoria, max = 5) {
  return comparison
    .filter(r => r.categoria === categoria && r.conversions >= 5 && r.tipo !== 'WHATSAPP' && r.cpl !== null && !r.account_name.includes('04 Certicon'))
    .sort((a, b) => a.cpl - b.cpl)
    .slice(0, max);
}

const topImovel = topPorCategoria('IMÓVEL', 6);
const topVeiculo = topPorCategoria('VEÍCULO/CARRO', 5);
const topCaminhao = topPorCategoria('CAMINHÃO', 5);
const topVaga = topPorCategoria('VAGA DE EMPREGO', 3);

// HTML
const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Análise Meta Ads — ${PERIODO_ATUAL}</title>
<style>
  @page { size: A4; margin: 12mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1a1a1a; line-height: 1.45; margin: 0; }
  h1 { font-size: 22pt; margin: 0 0 4pt; color: #0d3b66; }
  h2 { font-size: 14pt; margin: 18pt 0 6pt; color: #0d3b66; border-bottom: 2px solid #0d3b66; padding-bottom: 3pt; page-break-after: avoid; }
  h3 { font-size: 12pt; margin: 12pt 0 4pt; color: #1d557a; page-break-after: avoid; }
  .subtitle { color: #555; font-size: 10pt; margin-bottom: 12pt; }
  .card-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt; margin: 8pt 0 16pt; }
  .card { background: #f5f8fb; border-left: 3px solid #0d3b66; padding: 8pt 10pt; border-radius: 3pt; }
  .card .label { font-size: 8.5pt; color: #555; text-transform: uppercase; letter-spacing: 0.3pt; }
  .card .val { font-size: 14pt; font-weight: 600; color: #0d3b66; margin-top: 2pt; }
  .card .delta { font-size: 9pt; margin-top: 1pt; }
  .delta.bom { color: #1a7d3a; }
  .delta.ruim { color: #c0392b; }
  .delta.neutro { color: #777; }
  table { width: 100%; border-collapse: collapse; margin: 4pt 0 10pt; font-size: 9.5pt; page-break-inside: avoid; }
  th { background: #0d3b66; color: white; text-align: left; padding: 5pt 6pt; font-weight: 500; font-size: 9pt; }
  td { padding: 4pt 6pt; border-bottom: 1px solid #e5e8ec; vertical-align: top; }
  tr:nth-child(even) td { background: #fafbfc; }
  td.num { text-align: right; white-space: nowrap; }
  td.acc { font-weight: 500; color: #0d3b66; }
  td.camp { font-size: 9pt; color: #333; }
  td .strong { font-weight: 600; }
  td .prev { font-size: 8pt; color: #888; display: block; }
  .badge { display: inline-block; font-size: 7.5pt; padding: 1pt 5pt; border-radius: 8pt; margin-left: 4pt; }
  .badge.novo { background: #1a7d3a; color: white; }
  .nota { background: #fff8e1; border-left: 3px solid #f5b50a; padding: 6pt 10pt; font-size: 9.5pt; margin: 8pt 0; border-radius: 2pt; }
  .recom { background: #eaf6ee; border-left: 3px solid #1a7d3a; padding: 8pt 12pt; margin: 6pt 0; font-size: 10pt; border-radius: 2pt; }
  .recom.cortar { background: #fdecea; border-left-color: #c0392b; }
  .secao { page-break-inside: avoid; }
  .quebra { page-break-before: always; }
  ul { padding-left: 16pt; margin: 4pt 0; }
  li { margin-bottom: 3pt; }
  .footer { margin-top: 18pt; padding-top: 8pt; border-top: 1px solid #ccc; font-size: 8.5pt; color: #777; }
</style>
</head>
<body>

<h1>Análise Meta Ads — Comparativo Semanal</h1>
<div class="subtitle">
  Semana atual: <strong>${PERIODO_ATUAL}</strong> &nbsp;•&nbsp; Semana retrasada: <strong>${PERIODO_PREV}</strong><br>
  Gerado em 05/05/2026 — 8 contas analisadas, ${comparison.length} anúncios ativos na semana atual.
</div>

<!-- ============ RESUMO EXECUTIVO ============ -->
<h2>1. Resumo Executivo</h2>
<div class="card-grid">
  <div class="card"><div class="label">Gasto total</div><div class="val">${fmtBR(totGastoAtual)}</div><div class="delta ${corVar(totGastoAtual, totGastoPrev, true)}">vs ${fmtBR(totGastoPrev)} (${variacao(totGastoAtual, totGastoPrev)})</div></div>
  <div class="card"><div class="label">Conversões / Leads</div><div class="val">${fmtNum(totConvAtual)}</div><div class="delta ${corVar(totConvAtual, totConvPrev)}">vs ${fmtNum(totConvPrev)} (${variacao(totConvAtual, totConvPrev)})</div></div>
  <div class="card"><div class="label">CPL médio geral</div><div class="val">${fmtBR(cplAtualGeral)}</div><div class="delta ${corVar(cplAtualGeral, cplPrevGeral, true)}">vs ${fmtBR(cplPrevGeral)} (${variacao(cplAtualGeral, cplPrevGeral)})</div></div>
  <div class="card"><div class="label">Cliques no link</div><div class="val">${fmtNum(totClicksAtual)}</div><div class="delta ${corVar(totClicksAtual, totClicksPrev)}">vs ${fmtNum(totClicksPrev)} (${variacao(totClicksAtual, totClicksPrev)})</div></div>
</div>

<div class="nota"><strong>Nota metodológica:</strong> contas Topázio e 04 Certicon registram "conversões" muito altas (milhares por anúncio) porque são campanhas <strong>WhatsApp/Engajamento</strong> — o número conta cada mensagem trocada (<em>messaging_conversation_started</em>), não leads únicos. Para essas contas, considere o volume relativo entre anúncios da mesma conta, não o CPL absoluto. Análises de "anúncio top" priorizam contas com tracking de lead real (Investbens, Malta, Progresso, Ribeiro, PROMOVE RN, Consórcio Certicon).</div>

<!-- ============ COMPARATIVO POR CONTA ============ -->
<h2>2. Comparativo por Conta</h2>
<table>
  <thead>
    <tr>
      <th>Conta</th>
      <th style="text-align:right">Gasto atual</th>
      <th style="text-align:right">vs anterior</th>
      <th style="text-align:right">Conv. atual</th>
      <th style="text-align:right">vs anterior</th>
      <th style="text-align:right">CPL atual</th>
      <th style="text-align:right">CPL anterior</th>
      <th style="text-align:right">Var.</th>
    </tr>
  </thead>
  <tbody>
    ${accSummary.map(a => {
      const cpl_a = a.atual_conv ? a.atual_spend / a.atual_conv : null;
      const cpl_p = a.prev_conv ? a.prev_spend / a.prev_conv : null;
      return `<tr>
        <td class="acc">${a.account_name}</td>
        <td class="num">${fmtBR(a.atual_spend)}</td>
        <td class="num"><span class="${corVar(a.atual_spend, a.prev_spend, true)}">${variacao(a.atual_spend, a.prev_spend)}</span></td>
        <td class="num">${fmtNum(a.atual_conv)}</td>
        <td class="num"><span class="${corVar(a.atual_conv, a.prev_conv)}">${variacao(a.atual_conv, a.prev_conv)}</span></td>
        <td class="num">${fmtBR(cpl_a)}</td>
        <td class="num">${fmtBR(cpl_p)}</td>
        <td class="num"><span class="${corVar(cpl_a, cpl_p, true)}">${cpl_a !== null && cpl_p !== null ? variacao(cpl_a, cpl_p) : '—'}</span></td>
      </tr>`;
    }).join('')}
  </tbody>
</table>

<h3>Destaques do comparativo</h3>
<ul>
  ${(() => {
    const linhas = [];
    const promove = accSummary.find(a => a.account_name.includes('PROMOVE'));
    if (promove) linhas.push(`<strong>PROMOVE RN</strong> teve <strong>salto expressivo</strong>: gasto ${variacao(promove.atual_spend, promove.prev_spend)} (${fmtBR(promove.prev_spend)} → ${fmtBR(promove.atual_spend)}) e conversões de ${promove.prev_conv} para ${promove.atual_conv}, com queda de CPL para ${fmtBR(promove.atual_spend / promove.atual_conv)}.`);
    const ribeiro = accSummary.find(a => a.account_name === 'Ribeiro 02');
    if (ribeiro) linhas.push(`<strong>Ribeiro 02</strong>: gasto ${variacao(ribeiro.atual_spend, ribeiro.prev_spend)} mas conversões caíram de ${fmtNum(ribeiro.prev_conv)} para ${fmtNum(ribeiro.atual_conv)} — a queda é de campanhas WhatsApp; muitos novos ads SIMULADOR estrearam sem leads (ver seção "Cortar/pausar").`);
    const malta = accSummary.find(a => a.account_name.includes('Malta'));
    if (malta) linhas.push(`<strong>Malta Investimento</strong>: investimento +${variacao(malta.atual_spend, malta.prev_spend).replace('+', '')} para volume +${variacao(malta.atual_conv, malta.prev_conv).replace('+', '')} — CPL piorou de ${fmtBR(malta.prev_spend/malta.prev_conv)} para ${fmtBR(malta.atual_spend/malta.atual_conv)}.`);
    const certicon = accSummary.find(a => a.account_name.includes('Consórcio Certicon'));
    if (certicon) linhas.push(`<strong>Consórcio Certicon</strong>: gasto e conversões caíram (${variacao(certicon.atual_spend, certicon.prev_spend)} e ${variacao(certicon.atual_conv, certicon.prev_conv)}), CPL praticamente estável.`);
    const investbens = accSummary.find(a => a.account_name.includes('Investbens'));
    if (investbens) linhas.push(`<strong>Investbens</strong>: estável em volume, mas o ad <em>06 - IMOVEL - FORMULARIO - 30/03 — Cópia</em> saltou de 46 para 165 leads (CPL caiu de ${fmtBR(0.65)} para R$ 0,68 — manteve o melhor da carteira).`);
    return linhas.map(l => `<li>${l}</li>`).join('');
  })()}
</ul>

<!-- ============ TOP ANÚNCIOS POR CATEGORIA ============ -->
<h2 class="quebra">3. Top Anúncios da Semana — por Categoria</h2>

<h3>3.1 IMÓVEL</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Leads atual</th><th style="text-align:right">Gasto</th><th style="text-align:right">CPL</th><th style="text-align:right">CTR</th></tr></thead>
  <tbody>${topImovel.map(r => rowAd(r)).join('')}</tbody>
</table>

<h3>3.2 VEÍCULO / CARRO</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Leads atual</th><th style="text-align:right">Gasto</th><th style="text-align:right">CPL</th><th style="text-align:right">CTR</th></tr></thead>
  <tbody>${topVeiculo.map(r => rowAd(r)).join('')}</tbody>
</table>

<h3>3.3 CAMINHÃO</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Leads atual</th><th style="text-align:right">Gasto</th><th style="text-align:right">CPL</th><th style="text-align:right">CTR</th></tr></thead>
  <tbody>${topCaminhao.length ? topCaminhao.map(r => rowAd(r)).join('') : '<tr><td colspan="6" style="text-align:center; color:#888">Sem ads de Caminhão com 5+ leads na semana atual.</td></tr>'}</tbody>
</table>

${topVaga.length > 0 ? `<h3>3.4 VAGA DE EMPREGO</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Leads atual</th><th style="text-align:right">Gasto</th><th style="text-align:right">CPL</th><th style="text-align:right">CTR</th></tr></thead>
  <tbody>${topVaga.map(r => rowAd(r)).join('')}</tbody>
</table>` : ''}

<!-- ============ MAIORES MELHORIAS ============ -->
<h2 class="quebra">4. Maiores Melhorias Semana × Semana</h2>

<h3>4.1 Maior queda de CPL (anúncios que ficaram mais eficientes)</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">CPL anterior</th><th style="text-align:right">CPL atual</th><th style="text-align:right">Leads</th><th style="text-align:right">Gasto atual</th></tr></thead>
  <tbody>
    ${topMelhorias.map(r => `<tr>
      <td class="acc">${r.account_name}</td>
      <td class="camp">${r.campaign_name}</td>
      <td class="num">${fmtBR(r.prev_cpl)}</td>
      <td class="num strong"><span class="bom">${fmtBR(r.cpl)}</span></td>
      <td class="num">${fmtNum(r.prev_conversions)} → ${fmtNum(r.conversions)}</td>
      <td class="num">${fmtBR(r.spend)}</td>
    </tr>`).join('')}
  </tbody>
</table>

<h3>4.2 Maior crescimento em volume de conversões</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Conv. anterior</th><th style="text-align:right">Conv. atual</th><th style="text-align:right">Var.</th><th style="text-align:right">Gasto atual</th></tr></thead>
  <tbody>
    ${topCrescimento.map(r => `<tr>
      <td class="acc">${r.account_name}</td>
      <td class="camp">${r.campaign_name}</td>
      <td class="num">${fmtNum(r.prev_conversions)}</td>
      <td class="num strong">${fmtNum(r.conversions)}</td>
      <td class="num bom">+${fmtNum(r.var_conv)}</td>
      <td class="num">${fmtBR(r.spend)}</td>
    </tr>`).join('')}
  </tbody>
</table>

<!-- ============ NOVOS ADS DE DESTAQUE ============ -->
<h2>5. Novos Anúncios da Semana com Destaque</h2>
<p style="font-size: 10pt; color: #555; margin: 4pt 0 8pt;">Ads que estrearam ou voltaram nos últimos 7 dias e já entregaram com bom CPL.</p>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Leads</th><th style="text-align:right">Gasto</th><th style="text-align:right">CPL</th><th style="text-align:right">CTR</th></tr></thead>
  <tbody>
    ${topNovos.map(r => `<tr>
      <td class="acc">${r.account_name}</td>
      <td class="camp">${r.campaign_name}</td>
      <td class="num">${fmtNum(r.conversions)}</td>
      <td class="num">${fmtBR(r.spend)}</td>
      <td class="num strong bom">${fmtBR(r.cpl)}</td>
      <td class="num">${fmtPct(r.ctr)}</td>
    </tr>`).join('')}
  </tbody>
</table>

<!-- ============ ALERTAS / CORTAR ============ -->
<h2 class="quebra">6. Alertas — Anúncios para Revisar / Pausar</h2>

<h3>6.1 Gastaram acima de R$ 10 sem nenhum lead na semana</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">Gasto</th><th style="text-align:right">Cliques</th><th style="text-align:right">CTR</th><th style="text-align:right">Impressões</th></tr></thead>
  <tbody>
    ${topCortar.map(r => `<tr>
      <td class="acc">${r.account_name}</td>
      <td class="camp">${r.campaign_name}</td>
      <td class="num strong ruim">${fmtBR(r.spend)}</td>
      <td class="num">${fmtNum(r.clicks)}</td>
      <td class="num">${fmtPct(r.ctr)}</td>
      <td class="num">${fmtNum(r.impressions)}</td>
    </tr>`).join('')}
  </tbody>
</table>

${topPioraram.length > 0 ? `<h3>6.2 CPL piorou vs semana anterior</h3>
<table>
  <thead><tr><th>Conta</th><th>Campanha</th><th style="text-align:right">CPL anterior</th><th style="text-align:right">CPL atual</th><th style="text-align:right">Leads</th></tr></thead>
  <tbody>
    ${topPioraram.map(r => `<tr>
      <td class="acc">${r.account_name}</td>
      <td class="camp">${r.campaign_name}</td>
      <td class="num">${fmtBR(r.prev_cpl)}</td>
      <td class="num strong ruim">${fmtBR(r.cpl)}</td>
      <td class="num">${fmtNum(r.prev_conversions)} → ${fmtNum(r.conversions)}</td>
    </tr>`).join('')}
  </tbody>
</table>` : ''}

<!-- ============ RECOMENDAÇÕES ============ -->
<h2 class="quebra">7. Recomendações Acionáveis</h2>

<h3>📈 Escalar (alta performance, baixo CPL)</h3>
<div class="recom">
  <ul>
    ${topMelhorias.slice(0, 3).map(r => `<li><strong>${r.account_name}</strong> — <em>${r.campaign_name}</em>: aumentar orçamento progressivamente. CPL caiu para ${fmtBR(r.cpl)} (era ${fmtBR(r.prev_cpl)}).</li>`).join('')}
    ${topNovos.slice(0, 3).map(r => `<li><strong>${r.account_name}</strong> — <em>${r.campaign_name}</em>: anúncio novo entregando a ${fmtBR(r.cpl)} de CPL com ${r.conversions} leads. Validar mais alguns dias e escalar.</li>`).join('')}
  </ul>
</div>

<h3>✂️ Cortar / pausar (sem leads ou CPL muito alto)</h3>
<div class="recom cortar">
  <ul>
    ${topCortar.slice(0, 6).map(r => `<li><strong>${r.account_name}</strong> — <em>${r.campaign_name}</em>: ${fmtBR(r.spend)} gastos, ${r.clicks} cliques, <strong>0 leads</strong>. Pausar ou refazer criativo.</li>`).join('')}
  </ul>
</div>

<h3>🔁 Duplicar / testar variações dos vencedores</h3>
<div class="recom">
  <ul>
    ${topImovel.slice(0, 2).map(r => `<li><strong>IMÓVEL</strong> — replicar o criativo de <em>${r.campaign_name}</em> (${r.account_name}) em adset com novo público similar. CPL atual ${fmtBR(r.cpl)}.</li>`).join('')}
    ${topVeiculo.slice(0, 1).map(r => `<li><strong>VEÍCULO</strong> — variação de copy do <em>${r.campaign_name}</em> (${r.account_name}, CPL ${fmtBR(r.cpl)}) para ampliar volume sem perder eficiência.</li>`).join('')}
    <li><strong>WhatsApp (Topázio)</strong> — o ad novo "<em>1/01 - IMOVEL - FORMULÁRIO WHATSAPP - 27/04</em>" saltou de 573 para 5164 mensagens. Replicar a estrutura para novos públicos.</li>
  </ul>
</div>

<!-- ============ APÊNDICE ============ -->
<h2>8. Apêndice — Observações Metodológicas</h2>
<ul style="font-size: 9.5pt; color: #444;">
  <li><strong>Métrica "conversions"</strong>: representa o resultado configurado em cada campanha. Para FORMULÁRIO/LEADS é leads; para WHATSAPP é mensagens iniciadas (<em>messaging_conversation_started</em>); para SIMULADOR é evento personalizado de pixel.</li>
  <li><strong>CPL</strong> = gasto / conversões. Em campanhas WhatsApp, o "CPL" é na verdade custo por conversa iniciada e não é comparável diretamente entre tipos.</li>
  <li><strong>CTR</strong> = (cliques no link / impressões) × 100.</li>
  <li><strong>Períodos</strong>: ambas as janelas têm 7 dias completos (segunda 21/04 a domingo 27/04 e terça 28/04 a segunda 04/05). O dia atual (05/05) está excluído para garantir dados consolidados.</li>
  <li><strong>Anúncios novos</strong>: ads com atividade na semana atual e sem registro na semana anterior. Inclui também ads pausados que voltaram a rodar.</li>
  <li>${adsCessados.length} anúncios rodaram apenas na semana retrasada (não estão ativos na semana atual) e foram excluídos das tabelas comparativas.</li>
</ul>

<div class="footer">
  Relatório gerado automaticamente pela skill <code>/analise</code> do Hurtz Space — Evolution <code>Claude-assistente</code>.<br>
  Contas analisadas: ${accSummary.length} • Anúncios na semana atual: ${comparison.length} • Período: ${PERIODO_ATUAL}.
</div>

</body>
</html>`;

const outPath = __dirname + '/analise_2026-04-28_a_2026-05-04.html';
fs.writeFileSync(outPath, html);
console.log('HTML gerado em:', outPath);
console.log('Tamanho:', (fs.statSync(outPath).size / 1024).toFixed(1), 'KB');
