const fs = require('fs');
const EVO_URL = 'http://161.97.148.99:8080';
const EVO_KEY = 'troque_esta_chave';
const INSTANCE = 'Claude-assistente';
const GROUP = '120363396580969232@g.us';

const pdfPath = 'C:/Users/Brito/Desktop/principal/Projetos/Hurtz Space/relatorio_performance.pdf';
const buf = fs.readFileSync(pdfPath);
const b64 = buf.toString('base64');
console.log('PDF:', buf.length, 'bytes');

// Tentativa A: payload v1 (mediaMessage aninhado)
async function tryA() {
  console.log('\n--- Tentativa A: estrutura mediaMessage aninhada ---');
  const payload = {
    number: GROUP,
    mediaMessage: {
      mediatype: 'document',
      mimetype: 'application/pdf',
      caption: '*Relatório Meta Ads* — 01/05 a 03/05/2026',
      fileName: 'relatorio_meta_ads_01-05_a_03-05.pdf',
      media: b64
    }
  };
  const res = await fetch(`${EVO_URL}/message/sendMedia/${INSTANCE}`, {
    method: 'POST',
    headers: { 'apikey': EVO_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const t = await res.text();
  console.log('A) HTTP', res.status, '-', t.slice(0, 250));
}

// Tentativa B: prefixo data URI no media
async function tryB() {
  console.log('\n--- Tentativa B: media com prefixo data URI ---');
  const payload = {
    number: GROUP,
    mediatype: 'document',
    mimetype: 'application/pdf',
    caption: '*Relatório Meta Ads* — 01/05 a 03/05/2026',
    fileName: 'relatorio_meta_ads_01-05_a_03-05.pdf',
    media: 'data:application/pdf;base64,' + b64
  };
  const res = await fetch(`${EVO_URL}/message/sendMedia/${INSTANCE}`, {
    method: 'POST',
    headers: { 'apikey': EVO_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const t = await res.text();
  console.log('B) HTTP', res.status, '-', t.slice(0, 250));
}

// Tentativa C: endpoint sendFile alternativo (algumas versões usam)
async function tryC() {
  console.log('\n--- Tentativa C: endpoint /sendFile ---');
  const payload = {
    number: GROUP,
    mediatype: 'document',
    mimetype: 'application/pdf',
    caption: '*Relatório Meta Ads* — 01/05 a 03/05/2026',
    fileName: 'relatorio_meta_ads_01-05_a_03-05.pdf',
    media: b64
  };
  const res = await fetch(`${EVO_URL}/message/sendFile/${INSTANCE}`, {
    method: 'POST',
    headers: { 'apikey': EVO_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const t = await res.text();
  console.log('C) HTTP', res.status, '-', t.slice(0, 250));
}

(async () => {
  await tryA();
  await new Promise(r => setTimeout(r, 3000));
  await tryB();
  await new Promise(r => setTimeout(r, 3000));
  await tryC();
})();
