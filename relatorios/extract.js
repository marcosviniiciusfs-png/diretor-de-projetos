const fs = require('fs');
const path = require('path');

const src = 'C:/Users/Brito/.claude/projects/c--Users-Brito-Desktop-principal-Projetos-Hurtz-Space/43e23157-67bf-40a4-93b0-86ec9c0017a6/tool-results/toolu_017TkyXqqhwg5K3g6qgKnZsq.json';
const raw = fs.readFileSync(src, 'utf8');
const data = JSON.parse(raw);
const text = JSON.parse(data[0].text);

fs.writeFileSync('c:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/relatorios/semana_atual.json', JSON.stringify(text, null, 2));
console.log('Total accounts:', text.summary.total_accounts);
console.log('Total ads:', text.summary.total_ads);
console.log('Time range:', JSON.stringify(text.time_range));
