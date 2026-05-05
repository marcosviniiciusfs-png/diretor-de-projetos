#!/bin/bash
EVO_URL="http://161.97.148.99:8080"
EVO_KEY="troque_esta_chave"
INSTANCE="Claude-assistente"
GROUP="120363396580969232@g.us"

send_msg() {
  local idx="$1"
  local text="$2"
  echo "[$idx] enviando..."
  curl -s -o /tmp/resp.json -w "HTTP %{http_code}\n" --max-time 30 \
    -X POST "$EVO_URL/message/sendText/$INSTANCE" \
    -H "apikey: $EVO_KEY" \
    -H "Content-Type: application/json" \
    --data "$(jq -n --arg n "$GROUP" --arg t "$text" '{number:$n, text:$t}')"
}

MSG1='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Consórcio Certicon*

IMÓVEL - Poços de Caldas - FORMULÁRIO
LEADS: 24
Custo por lead: R$ 2,91

IMÓVEL - Poços de Caldas - CONVERSÃO PERSONALIZADA
LEADS: 4
Custo por lead: R$ 2,64

CAMINHÃO - Poços de Caldas - CONVERSÃO PERSONALIZADA
LEADS: 1
Custo por lead: R$ 23,92

_Valor gasto: R$ 104,41_'

MSG2='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - DR. PAULO MORAES*

CONSULTA - Parauapebas - WHATSAPP
LEADS: 11
Custo por lead: R$ 10,23

_Valor gasto: R$ 112,54_'

MSG3='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Líder*

IMÓVEL - Eldorado dos Carajás - FORMULÁRIO
LEADS: 33
Custo por lead: R$ 4,71

_Valor gasto: R$ 155,29_'

MSG4='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Dr Alan Andrade*

CONSULTA GINECOLÓGICA - Parauapebas - WHATSAPP
LEADS: 12
Custo por lead: R$ 5,99

NINFOPLASTIA - Parauapebas - WHATSAPP
LEADS: 11
Custo por lead: R$ 3,01

IMPLANTE HORMONAL - Parauapebas - WHATSAPP
LEADS: 2
Custo por lead: R$ 20,57

_Valor gasto: R$ 146,02_'

MSG5='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - PROMOVE RN*

IMÓVEL - Parauapebas - FORMULÁRIO
LEADS: 56
Custo por lead: R$ 2,65

CARRO - Parauapebas - FORMULÁRIO
LEADS: 32
Custo por lead: R$ 1,69

_Valor gasto: R$ 202,75_'

MSG6='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Topázio - 3356*

IMÓVEL - Brasília - FORMULÁRIO
LEADS: 9
Custo por lead: R$ 8,09

IMÓVEL - Brasília - WHATSAPP
LEADS: 8
Custo por lead: R$ 5,25

_Valor gasto: R$ 114,75_'

MSG7='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Investbens*

IMÓVEL - Rio Branco - FORMULÁRIO
LEADS: 69
Custo por lead: R$ 2,55

VAGA DE EMPREGO - Rio Branco - WHATSAPP
LEADS: 13
Custo por lead: R$ 2,59

_Valor gasto: R$ 209,64_'

MSG8='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Malta Investimento*

IMÓVEL - Parauapebas - FORMULÁRIO
LEADS: 49
Custo por lead: R$ 2,91

VEÍCULO - Parauapebas - FORMULÁRIO
LEADS: 18
Custo por lead: R$ 5,04

_Valor gasto: R$ 233,58_'

MSG9='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - 04 Certicon - 0044*

IMÓVEL - Poços de Caldas - WHATSAPP
LEADS: 18
Custo por lead: R$ 3,35

_Valor gasto: R$ 60,29_'

MSG10='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Progresso*

IMÓVEL - Senhor do Bonfim - FORMULÁRIO
LEADS: 16
Custo por lead: R$ 3,78

VEÍCULO - Senhor do Bonfim - FORMULÁRIO
LEADS: 9
Custo por lead: R$ 7,44

_Valor gasto: R$ 139,79_'

MSG11='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Dominar Empreendimentos*

IMÓVEL - Castanhal - FORMULÁRIO
LEADS: 25
Custo por lead: R$ 3,24

_Valor gasto: R$ 81,11_'

MSG12='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*Líder Imperial*

IMÓVEL - Itaberaba - WHATSAPP
LEADS: 2
Custo por lead: R$ 3,93

_Valor gasto: R$ 7,86_'

MSG13='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*CA - Dra. Sarah Rangel*

BLEFAROPLASTIA - Parauapebas - WHATSAPP
LEADS: 26
Custo por lead: R$ 7,85

_Valor gasto: R$ 203,99_'

MSG14='*RELATÓRIO META ADS*
_Período: 29/04/2026 a 01/05/2026_

*Ribeiro 02*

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

💰 *GASTO TOTAL CONSOLIDADO: R$ 2.401,46*'

for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14; do
  var="MSG$i"
  send_msg "$i/14" "${!var}"
  if [ "$i" -lt 14 ]; then
    sleep 5
  fi
done

echo ""
echo "✅ Todos os 14 relatórios enviados."
