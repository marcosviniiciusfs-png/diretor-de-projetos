const fs = require('fs');

const EVO_URL = 'http://161.97.148.99:8080';
const EVO_KEY = 'troque_esta_chave';
const INSTANCE = 'Claude-assistente';
const GROUP = '120363396580969232@g.us';

const PDF_PATH = __dirname + '/analise_2026-04-28_a_2026-05-04.pdf';
const FILENAME = 'analise_meta_ads_2026-04-28_a_2026-05-04.pdf';

const CAPTION = `*Análise Meta Ads — Comparativo Semanal*

📅 Semana atual: 28/04 a 04/05/2026
📅 Semana retrasada: 21/04 a 27/04/2026

Análise comparativa das 8 contas com:
• Resumo executivo (gasto, leads, CPL geral)
• Comparativo conta a conta (variação %)
• Top anúncios por categoria (Imóvel, Veículo, Caminhão)
• Maiores melhorias semana × semana
• Novos ads de destaque
• Alertas de ads sem leads (cortar/pausar)
• Recomendações acionáveis (escalar / cortar / duplicar)`;

const pdf = fs.readFileSync(PDF_PATH);
const b64 = pdf.toString('base64');
console.log('PDF:', pdf.length, 'bytes |', (pdf.length / 1024).toFixed(1), 'KB');

const payload = {
  number: GROUP,
  mediatype: 'document',
  mimetype: 'application/pdf',
  caption: CAPTION,
  fileName: FILENAME,
  media: b64
};

(async () => {
  const res = await fetch(`${EVO_URL}/message/sendMedia/${INSTANCE}`, {
    method: 'POST',
    headers: { 'apikey': EVO_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const t = await res.text();
  console.log('HTTP', res.status);
  let p; try { p = JSON.parse(t); } catch { p = { raw: t.slice(0, 400) }; }
  console.log('id:', p?.key?.id, '| status:', p?.status);
  if (!res.ok) {
    console.log('FAIL body:', t.slice(0, 600));
    process.exit(1);
  }
  console.log('\n✅ PDF enviado ao grupo.');
})();
