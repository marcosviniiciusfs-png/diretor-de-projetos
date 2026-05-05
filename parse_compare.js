const fs = require('fs');
const file = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/c6bf1bde-22c2-42da-86c9-3c90d8f7ac42/tool-results/toolu_011nnkbqP9v5i1XYph4GTHb2.json';
const raw = fs.readFileSync(file, 'utf8');
const arr = JSON.parse(raw);
const inner = JSON.parse(arr[0].text);
const out = {};
inner.results.forEach(r => {
  if (!r.insights) return;
  out[r.account_id] = {};
  r.insights.forEach(c => {
    out[r.account_id][c.campaign_id] = {
      name: c.campaign_name,
      imp: c.impressions, clk: c.clicks, spend: c.spend,
      ctr: c.ctr, conv: c.conversions || 0,
      status: c.effective_status
    };
  });
});
fs.writeFileSync('C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/compare_data.json', JSON.stringify(out, null, 2));
console.log('OK - escrito compare_data.json');
console.log('contas:', Object.keys(out).length);
let total = 0;
Object.values(out).forEach(c => total += Object.keys(c).length);
console.log('campanhas:', total);
