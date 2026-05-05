const fs = require('fs');
const EVO_URL = 'http://161.97.148.99:8080';
const EVO_KEY = 'troque_esta_chave';
const INSTANCE = 'Claude-assistente';
const GROUP = '120363396580969232@g.us';

const pdf = fs.readFileSync('C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/relatorio_full.pdf');
const b64 = pdf.toString('base64');
console.log('PDF:', pdf.length, 'bytes');

const payload = {
  number: GROUP,
  mediatype: 'document',
  mimetype: 'application/pdf',
  caption: '*Relatório Meta Ads* — 27/04 a 03/05/2026\n\nRelatório agrupado por PRODUTO + CIDADE + TIPO (Formulário, WhatsApp, Conversão Personalizada). Contas que pararam de veicular antes de 03/05 mostram a data do último dia com gasto.',
  fileName: 'relatorio_meta_ads_27-04_a_03-05.pdf',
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
  let p; try { p = JSON.parse(t); } catch { p = { raw: t.slice(0, 300) }; }
  console.log('id:', p?.key?.id, '| status:', p?.status);
})();
