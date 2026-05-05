const EVO_URL = 'http://161.97.148.99:8080';
const EVO_KEY = 'troque_esta_chave';
const INSTANCE = 'Claude-assistente';
const GROUP = '120363396580969232@g.us';

const HEADER = '*RELATÓRIO META ADS*\n_Período: 29/04/2026 a 01/05/2026_\n\n';

const messages = [
  HEADER + `*CA - Consórcio Certicon*

IMÓVEL - Poços de Caldas - FORMULÁRIO
LEADS: 24
Custo por lead: R$ 2,91

IMÓVEL - Poços de Caldas - CONVERSÃO PERSONALIZADA
LEADS: 4
Custo por lead: R$ 2,64

CAMINHÃO - Poços de Caldas - CONVERSÃO PERSONALIZADA
LEADS: 1
Custo por lead: R$ 23,92

_Valor gasto: R$ 104,41_`,

  HEADER + `*CA - DR. PAULO MORAES*

CONSULTA - Parauapebas - WHATSAPP
LEADS: 11
Custo por lead: R$ 10,23

_Valor gasto: R$ 112,54_`,

  HEADER + `*CA - Líder*

IMÓVEL - Eldorado dos Carajás - FORMULÁRIO
LEADS: 33
Custo por lead: R$ 4,71

_Valor gasto: R$ 155,29_`,

  HEADER + `*CA - Dr Alan Andrade*

CONSULTA GINECOLÓGICA - Parauapebas - WHATSAPP
LEADS: 12
Custo por lead: R$ 5,99

NINFOPLASTIA - Parauapebas - WHATSAPP
LEADS: 11
Custo por lead: R$ 3,01

IMPLANTE HORMONAL - Parauapebas - WHATSAPP
LEADS: 2
Custo por lead: R$ 20,57

_Valor gasto: R$ 146,02_`,

  HEADER + `*CA - PROMOVE RN*

IMÓVEL - Parauapebas - FORMULÁRIO
LEADS: 56
Custo por lead: R$ 2,65

CARRO - Parauapebas - FORMULÁRIO
LEADS: 32
Custo por lead: R$ 1,69

_Valor gasto: R$ 202,75_`,

  HEADER + `*CA - Topázio - 3356*

IMÓVEL - Brasília - FORMULÁRIO
LEADS: 9
Custo por lead: R$ 8,09

IMÓVEL - Brasília - WHATSAPP
LEADS: 8
Custo por lead: R$ 5,25

_Valor gasto: R$ 114,75_`,

  HEADER + `*CA - Investbens*

IMÓVEL - Rio Branco - FORMULÁRIO
LEADS: 69
Custo por lead: R$ 2,55

VAGA DE EMPREGO - Rio Branco - WHATSAPP
LEADS: 13
Custo por lead: R$ 2,59

_Valor gasto: R$ 209,64_`,

  HEADER + `*CA - Malta Investimento*

IMÓVEL - Parauapebas - FORMULÁRIO
LEADS: 49
Custo por lead: R$ 2,91

VEÍCULO - Parauapebas - FORMULÁRIO
LEADS: 18
Custo por lead: R$ 5,04

_Valor gasto: R$ 233,58_`,

  HEADER + `*CA - 04 Certicon - 0044*

IMÓVEL - Poços de Caldas - WHATSAPP
LEADS: 18
Custo por lead: R$ 3,35

_Valor gasto: R$ 60,29_`,

  HEADER + `*CA - Progresso*

IMÓVEL - Senhor do Bonfim - FORMULÁRIO
LEADS: 16
Custo por lead: R$ 3,78

VEÍCULO - Senhor do Bonfim - FORMULÁRIO
LEADS: 9
Custo por lead: R$ 7,44

_Valor gasto: R$ 139,79_`,

  HEADER + `*CA - Dominar Empreendimentos*

IMÓVEL - Castanhal - FORMULÁRIO
LEADS: 25
Custo por lead: R$ 3,24

_Valor gasto: R$ 81,11_`,

  HEADER + `*Líder Imperial*

IMÓVEL - Itaberaba - WHATSAPP
LEADS: 2
Custo por lead: R$ 3,93

_Valor gasto: R$ 7,86_`,

  HEADER + `*CA - Dra. Sarah Rangel*

BLEFAROPLASTIA - Parauapebas - WHATSAPP
LEADS: 26
Custo por lead: R$ 7,85

_Valor gasto: R$ 203,99_`,

  HEADER + `*Ribeiro 02*

IMÓVEL - Cananã dos Carajás - WHATSAPP
LEADS: 6
Custo por lead: R$ 2,66

IMÓVEL - Cananã dos Carajás - CONVERSÃO PERSONALIZADA
LEADS: 28
Custo por lead: R$ 4,46

MOTO - Cananã dos Carajás - CONVERSÃO PERSONALIZADA
LEADS: 57
Custo por lead: R$ 3,23

CARRO - Cananã dos Carajás - CONVERSÃO PERSONALIZADA
LEADS: 8
Custo por lead: R$ 8,23

IMÓVEL - Parauapebas - CONVERSÃO PERSONALIZADA
LEADS: 25
Custo por lead: R$ 4,82

CARRO - Parauapebas - CONVERSÃO PERSONALIZADA
LEADS: 17
Custo por lead: R$ 2,92

CAMINHÃO BAU - Parauapebas - CONVERSÃO PERSONALIZADA
LEADS: 12
Custo por lead: R$ 5,70

_Valor gasto: R$ 629,45_

━━━━━━━━━━━━━━━━━━━━

💰 *GASTO TOTAL CONSOLIDADO: R$ 2.401,46*`,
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
  console.log('\n✅ Todos os 14 relatórios enviados.');
})();
