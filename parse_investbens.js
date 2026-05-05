const fs = require('fs');
const path = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/c365db6d-c587-4b5e-b05b-e6b651d36ccd/tool-results/mcp-meta-ads-get_insights-1777915352156.txt';
const raw = fs.readFileSync(path, 'utf8');
const wrap = JSON.parse(raw);
const inner = JSON.parse(wrap.result);
const data = inner.data;

console.log('Paging:', JSON.stringify(inner.paging, null, 2));
console.log('Items:', data.length);
console.log();

// Listar nome de todas campanhas/ads únicos
const camps = {};
data.forEach(r => {
  if (!camps[r.campaign_id]) camps[r.campaign_id] = { name: r.campaign_name, ads: [] };
  camps[r.campaign_id].ads.push({
    ad_id: r.ad_id,
    ad_name: r.ad_name,
    spend: parseFloat(r.spend),
    impressions: parseInt(r.impressions||0),
    clicks: parseInt(r.clicks||0),
    actions: r.actions || []
  });
});

Object.entries(camps).forEach(([id, c]) => {
  const totalSpend = c.ads.reduce((s,a)=>s+a.spend,0);
  console.log(`[${id}] ${c.name} — ads: ${c.ads.length}, spend: R$${totalSpend.toFixed(2)}`);
  c.ads.forEach(a => {
    const actionsTypes = a.actions.map(x=>x.action_type+'='+x.value).join(', ');
    console.log(`   • ${a.ad_name} (R$${a.spend.toFixed(2)})`);
    console.log(`     actions: ${actionsTypes}`);
  });
  console.log();
});

const grandTotal = data.reduce((s,r)=>s+parseFloat(r.spend),0);
console.log('TOTAL SPEND:', grandTotal.toFixed(2));
