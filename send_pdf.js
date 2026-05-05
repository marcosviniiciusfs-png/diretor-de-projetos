const fs = require('fs');
const path = require('path');

const EVO_URL = 'http://161.97.148.99:8080';
const EVO_KEY = 'troque_esta_chave';
const INSTANCE = 'Claude-assistente';
const GROUP = '120363396580969232@g.us';

const pdfPath = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/relatorio_performance.pdf';
const fileBuf = fs.readFileSync(pdfPath);
const b64 = fileBuf.toString('base64');
console.log('PDF size:', fileBuf.length, 'bytes — base64:', b64.length, 'chars');

const fileName = 'relatorio_meta_ads_2026-05-01_a_2026-05-03.pdf';
const caption = '*Relatório Meta Ads* — período 01/05/2026 a 03/05/2026\n\nAnálise de performance das 8 contas com comparativo aos 3 dias anteriores. Top anúncios por categoria (Imóvel, Carro/Veículo, Caminhão, Moto, Vaga de Emprego) com IDs específicos e recomendações acionáveis.';

const payload = {
  number: GROUP,
  mediatype: 'document',
  mimetype: 'application/pdf',
  caption,
  fileName,
  media: b64
};

(async () => {
  const res = await fetch(`${EVO_URL}/message/sendMedia/${INSTANCE}`, {
    method: 'POST',
    headers: { 'apikey': EVO_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const text = await res.text();
  console.log('HTTP', res.status);
  let parsed;
  try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0,500) }; }
  console.log('Response:', JSON.stringify(parsed, null, 2).slice(0, 800));
})();
