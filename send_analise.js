const EVO_URL = 'http://161.97.148.99:8080';
const EVO_KEY = 'troque_esta_chave';
const INSTANCE = 'Claude-assistente';
const GROUP = '120363396580969232@g.us';

const messages = [
  // 1. Resumo geral
`*ANÁLISE COMPARATIVA META ADS*
_Semana atual: Seg 27/04 a Qui 30/04_
_Semana passada: Seg 20/04 a Qui 23/04_

Análise das 8 contas: Consórcio Certicon, PROMOVE RN, Topázio 3356, Investbens, Malta, 04 Certicon, Progresso, Ribeiro 02.

*PANORAMA GERAL*

✅ *Melhoraram esta semana:*
• Investbens — campanha "06 - IMOVEL FORMULARIO 30/03 Cópia" disparou de 14 → 96 conversões com mesma verba (R$62), CTR subiu de 3,61% → 3,61% mas com escala 2x maior
• Malta — escalou versões "ESCALANDO" da 09 IMOVEL com sucesso (30 conv, R$22)
• Consórcio Certicon — campanha "01/04 IMOVEL FORMULARIO 27/04" entregou 47 conversões, CTR 2,26%

🆕 *Estrearam esta semana (sem comparativo):*
• PROMOVE RN: 56 leads imóvel + 32 leads carro
• 04 Certicon - 0044: 18 leads (engajamento)
• Ribeiro 02: forte volume em SIMULADOR (imóvel/moto/carro/caminhão)

⚠️ *Atenção:*
• Topázio - 3356: gasto caiu de R$321 → R$169 (-47%) e CTR mantido — pode ser reduzido sem perda
• Progresso: CARRO/VEÍCULO travado, melhores ads são IMÓVEL
• Ribeiro 02: WHATSAPP CANAÃ (R$66 gastos) gerou poucos leads diretos`,

  // 2. IMÓVEL
`*🏠 TOP ANÚNCIOS - IMÓVEL*
_Período: 27-30/04_

🥇 *MELHOR CPL (FORMULÁRIO):*
Investbens "06 - IMOVEL FORMULARIO 30/03 Cópia"
ID anúncio: \`120243763865130107\`
Leads: 96 | Gasto: R$ 61,94 | CTR: 3,61%
*CPL: R$ 0,65*

🥈 Progresso "NEW 005 - IMÓVEL - LEADS - 16/04"
ID anúncio: \`120251968288260112\`
Leads: 29 | Gasto: R$ 22,29 | CTR: 3,30%
CPL: R$ 0,77

🥉 Malta "09 - IMOVEL LEADS 24/04"
ID anúncio: \`120244564550840675\`
Leads: 30 | Gasto: R$ 22,12 | CTR: 4,60%
CPL: R$ 0,74

📈 *Outros destaques:*
• PROMOVE RN "02 - IMÓVEL LEADS 25/04 Cópia" — ID \`120244918695570361\` — 28 leads, CPL R$1,20
• Investbens "04 - IMOVEL FORMULARIO 30/03" — ID \`120242168643480107\` — 47 leads, CPL R$1,34
• Investbens "10 - IMOVEL FORMULARIO 20/04" — ID \`120243350934580107\` — 26 leads, CPL R$0,94
• Consórcio Certicon "01/04 IMOVEL 27/04" — ID \`120243409515880726\` — 47 conv, CPL R$1,26

📊 Vs semana passada:
• Investbens "06" passou de 14 → 96 leads (+585%)
• Investbens "04" passou de 38 → 47 leads (+24%)`,

  // 3. CARRO / VEÍCULO
`*🚗 TOP ANÚNCIOS - CARRO/VEÍCULO*
_Período: 27-30/04_

🥇 *MELHOR CPL:*
PROMOVE RN "01 - CARRO LEADS 25/04" (ativo)
ID anúncio: \`120244747239850361\`
Leads: 33 | Gasto: R$ 25,16 | CTR: 4,59%
*CPL: R$ 0,76*

🥈 PROMOVE RN "01 - CARRO LEADS 25/04 — Cópia"
ID anúncio: \`120244918695600361\`
Leads: 42 | Gasto: R$ 35,92 | CTR: 4,67%
CPL: R$ 0,86

🥉 Malta "08 - VEICULO LEADS 04/04"
ID anúncio: \`120243473853460675\`
Leads: 16 | Gasto: R$ 23,07 | CTR: 2,91%
CPL: R$ 1,44

📈 *Outros destaques:*
• Malta "08 - VEICULO LEADS 22/04" — ID \`120244458253350675\` — 30 leads, CPL R$1,98
• Malta "08 - VEICULO ESCALANDO 04/04" — ID \`120244820735930675\` — 8 leads, CPL R$3,28 (escalou orçamento)
• Ribeiro 02 "05 - CARRO SIMULEAD 29/04" — ID \`120248221688910427\` — 14 leads pixel, CPL R$1,81

📊 Vs semana passada:
• Malta "08 - VEICULO 22/04" passou de 10 → 30 leads (+200%)
• PROMOVE RN é nova esta semana — performance excepcional já`,

  // 4. CAMINHÃO
`*🚛 TOP ANÚNCIOS - CAMINHÃO*
_Período: 27-30/04_

🥇 *MELHOR PERFORMANCE:*
Consórcio Certicon "02 - CAMINHÃO CODICIONAL 27/11/25"
ID anúncio: \`120235615630070726\`
Leads: 6 | Gasto: R$ 20,96 | CTR: 1,93%
*CPL: R$ 3,49*

🥈 Ribeiro 02 "06 - CAMINHÃO BAU SIMULEAD 29/04"
ID anúncio: \`120248221895290427\`
Leads: 12 (custom pixel) | Gasto: R$ 40,26 | CTR: 2,05%
CPL: R$ 3,36

🥉 Consórcio Certicon "1/0 - CAMINHÃO SIMULADOR 29/01"
ID anúncio: \`120238821859080726\`
Leads: 3 | Gasto: R$ 38,62 | CTR: 1,15%
CPL: R$ 12,87 (alto — revisar criativo)

⚠️ *Pontos críticos:*
• CAMINHÃO é a categoria com menor volume e maior CPL nas 8 contas
• Apenas 2 contas anunciam CAMINHÃO ativamente: Consórcio Certicon e Ribeiro 02
• "1/0 SIMULADOR" e "1/0 CAMINHÃO SIMULADOR 24/04" estão com CTR muito baixo (<1,2%) — sugiro pausar e refazer copy/criativo

📊 Vs semana passada:
• Consórcio Certicon "1/0 SIMULADOR 29/01" gastou R$17,45 (1 conv) → R$38,62 (3 conv) — escalou mas CPL ainda alto
• Ribeiro 02 estreia este período`,

  // 5. Recomendações
`*💡 RECOMENDAÇÕES PRINCIPAIS*

🎯 *ESCALAR (alta performance, baixo CPL):*
1. Investbens — anúncio \`120243763865130107\` (06 IMOVEL Cópia) — CPL R$0,65, é o melhor de todos
2. PROMOVE RN — anúncios CARRO \`120244747239850361\` e \`120244918695600361\` — CPL <R$0,90
3. Progresso — anúncio \`120251968288260112\` (NEW 005 IMÓVEL 16/04) — CPL R$0,77

✂️ *CORTAR/PAUSAR:*
• Topázio "04 - IMOVEL FORMULÁRIO WHATSAPP 18/04" — baixa entrega
• Consórcio Certicon "1/0 CAMINHÃO SIMULADOR 24/04" (CTR 3,57% mas só R$0,80 gastos)
• Progresso "TESTE 01 VEICULO LEADS 16/04" — CTR 0,35% e quase nenhum lead
• Progresso "CLIENTE CONTEMPLADO 28/04" — CTR 0,17% (criativo não engaja)

🔄 *DUPLICAR/TESTAR:*
• Modelo "ESCALANDO" da Malta deu certo — replicar nos top performers da Investbens e PROMOVE RN
• PROMOVE RN tem todas campanhas de IMÓVEL com CTR >5% — testar variações do criativo vencedor

📌 *Observação metodológica:*
Hook rate (3-sec video views) e Connect rate de WhatsApp não foram incluídos nesta análise para manter a resposta rápida. Posso fazer um pull específico para essas métricas se quiser ver detalhe de criativo de vídeo.

_Análise gerada automaticamente | Próxima execução pode ser agendada via /loop_`
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function send(text, idx, total) {
  const res = await fetch(`${EVO_URL}/message/sendText/${INSTANCE}`, {
    method: 'POST',
    headers: { 'apikey': EVO_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ number: GROUP, text }),
  });
  const body = await res.text();
  let parsed;
  try { parsed = JSON.parse(body); } catch { parsed = { raw: body }; }
  const status = parsed?.status || res.status;
  const id = parsed?.key?.id || '—';
  console.log(`[${idx}/${total}] HTTP ${res.status} | status=${status} | id=${id}`);
  if (!res.ok) console.log('  body:', body.slice(0, 300));
}

(async () => {
  for (let i = 0; i < messages.length; i++) {
    await send(messages[i], i + 1, messages.length);
    if (i < messages.length - 1) await sleep(5000);
  }
  console.log('\n✅ Análise completa enviada.');
})();
