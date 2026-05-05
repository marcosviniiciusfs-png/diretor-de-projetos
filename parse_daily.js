const fs = require('fs');
const file = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/c6bf1bde-22c2-42da-86c9-3c90d8f7ac42/tool-results/mcp-meta-ads-bulk_get_insights-1777894034521.txt';
const raw = fs.readFileSync(file, 'utf8');
const arr = JSON.parse(raw);
const inner = JSON.parse(arr[0].text);
const out = {};
inner.results.forEach(r => {
  if (!r.insights || r.status !== 'success') return;
  const days = {};
  // segmented_metrics: array of per-period objects
  if (r.segmented_metrics) {
    r.segmented_metrics.forEach(d => {
      days[d.date_start] = d.spend || 0;
    });
  }
  // Or insights might already be an array of day breakdowns
  if (Array.isArray(r.insights)) {
    r.insights.forEach(d => {
      if (d.date_start) days[d.date_start] = (days[d.date_start] || 0) + (d.spend || 0);
    });
  }
  out[r.account_id] = { name: r.account_name, days };
});
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync('C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/daily_spend.json', JSON.stringify(out, null, 2));
