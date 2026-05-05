const fs = require('fs');
const file = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/c6bf1bde-22c2-42da-86c9-3c90d8f7ac42/tool-results/toolu_015t1rBhJ8cPMV8cEeNPRzyd.json';
const raw = fs.readFileSync(file, 'utf8');
const arr = JSON.parse(raw);
const inner = JSON.parse(arr[0].text);
console.log('Total:', JSON.stringify(inner.summary));
inner.results.forEach(r => {
  console.log('\n=== ' + r.account_name + ' (' + r.account_id + ') status=' + r.status);
  if (r.insights) {
    r.insights.forEach(c => {
      console.log('  ' + c.campaign_id + ' | ' + c.campaign_name + ' | imp=' + c.impressions + ' clk=' + c.clicks + ' spend=R$' + c.spend + ' ctr=' + (c.ctr || 0).toFixed(2) + '% status=' + c.effective_status);
    });
  }
});
