---
name: analise
trigger: /analise
description: Análise comparativa de performance das contas Meta Ads dos últimos 3 dias (excluindo o dia da solicitação), entregue como PDF único organizado no grupo do WhatsApp.
---

# Skill: /analise

> Histórico: até 04/05/2026 esse comportamento era disparado por `/relatorio`. Agora os comandos são distintos:
> - `/analise` → análise comparativa profunda (este arquivo)
> - `/relatorio` → relatório operacional simples em PDF (ver `skills/relatorio/SKILL.md`)

## Gatilho

Mensagem no WhatsApp começando com `/analise` enviada para a instância Evolution `Claude-assistente`. Pode ser disparada de qualquer chat (individual ou grupo) — a entrega é sempre no grupo configurado abaixo.

## Período analisado

**Sempre os últimos 3 dias COMPLETOS, excluindo o dia da solicitação.**

Exemplos:
- Solicitado em sábado 03/05 → analisa 30/04, 01/05, 02/05
- Solicitado em segunda 05/05 → analisa 02/05, 03/05, 04/05
- Solicitado em quarta 07/05 → analisa 04/05, 05/05, 06/05

Não usar atalhos como `last_3d` do Meta — calcular manualmente `since` e `until` baseado em `hoje - 3` e `hoje - 1`.

## Contas analisadas

Todas as 8 contas com atividade recorrente:

| # | Conta | Account ID |
|---|---|---|
| 1 | CA - Consórcio Certicon | `act_478905369997301` |
| 2 | CA - PROMOVE RN | `act_957167073037577` |
| 3 | CA - Topázio - 3356 | `act_1466530014727381` |
| 4 | CA - Investbens | `act_1275206380648285` |
| 5 | CA - Malta Investimento | `act_767057339654401` |
| 6 | CA - 04 Certicon - 0044 | `act_1774021543221635` |
| 7 | CA - Progresso | `act_1130730115332076` |
| 8 | Ribeiro 02 | `act_1285988570326497` |

Se nova conta entrar no escopo, adicionar aqui.

## Métricas a apurar (por anúncio)

- **CPL** = gasto / leads (ponderado, igual ao gerenciador Meta)
- **CTR** = (clicks / impressions) × 100
- **Cliques no link** (`link_click`)
- **Connect rate** = `messaging_conversation_started_7d` / `link_click` × 100 (apenas WhatsApp)
- **Hook rate** = `video_3_sec_watched_actions` / impressions × 100 (apenas vídeo)
- **Frequência**, **Alcance**, **CPM**

Tipos de campanha (identificar pelo nome + actions):
- **FORMULÁRIO**: action `onsite_conversion.lead_grouped` predominante
- **WHATSAPP**: actions `messaging_*` predominantes
- **CONVERSÃO PERSONALIZADA**: actions `offsite_conversion.fb_pixel_lead` ou `offsite_conversion.custom.*`

## Categorias do relatório

Agrupar anúncios por categoria de produto, identificada pelo nome da campanha:

- **IMÓVEL** (contém "IMOVEL" ou "IMÓVEL")
- **VEÍCULO/CARRO** (contém "VEICULO", "CARRO")
- **CAMINHÃO** (contém "CAMINHÃO", "CAMINHAO")
- **MOTO** (contém "MOTO")
- **VAGA DE EMPREGO** (contém "VAGA")
- **CONSULTA / SAÚDE** (contém nomes de procedimentos médicos)
- **OUTROS** (não classificados)

Listar apenas categorias que tiveram veiculação no período. Priorizar as 3 principais: IMÓVEL, VEÍCULO/CARRO, CAMINHÃO.

## Estrutura do PDF (saída)

Arquivo único, organizado em seções:

1. **Capa / Resumo Executivo**
   - Período analisado
   - Gasto total consolidado
   - Total de leads gerados (todas categorias)
   - CPL médio ponderado geral

2. **Comparativo: período atual × 3 dias anteriores**
   - Variação de gasto, leads, CPL e CTR por conta
   - Destaques (melhoraram / pioraram / estrearam)

3. **Top anúncios por categoria** (uma seção para cada categoria com veiculação)
   - 3 a 5 melhores anúncios da categoria
   - Para cada: ID do anúncio, nome da campanha, conta, leads, gasto, CTR, CPL
   - Priorizar campanhas com maior tempo de veiculação

4. **Recomendações acionáveis**
   - Escalar (alta performance, baixo CPL)
   - Cortar/pausar (CTR baixo, CPL alto, sem leads)
   - Duplicar/testar (variações dos vencedores)

5. **Apêndice** — observações metodológicas, limitações de dados se houver

## Entrega

- **Destino:** grupo `120363396580969232@g.us` na instância `Claude-assistente`
- **Formato:** **um único arquivo PDF** (não enviar mensagens separadas — o relatório completo vai num PDF só)
- **Endpoint:** `POST http://161.97.148.99:8080/message/sendMedia/Claude-assistente` com `mediatype: "document"` e o PDF em base64
- **Filename:** `relatorio_meta_ads_<YYYY-MM-DD>_a_<YYYY-MM-DD>.pdf`
- **Caption:** "*Relatório Meta Ads* — período YYYY-MM-DD a YYYY-MM-DD"

## Implementação técnica (referência)

Para gerar o PDF localmente:
1. Criar HTML estilizado em `relatorios/<data>.html` com a estrutura da seção anterior
2. Converter via Edge headless: `msedge.exe --headless=new --print-to-pdf="$TEMP/<arquivo>.pdf" "file:///<html>"`
3. Copiar do TEMP para a pasta do projeto (Chrome/Edge não consegue gravar direto na pasta sandboxed)
4. Codificar em base64: `base64 -w0 <pdf>` ou Node `fs.readFileSync(...).toString('base64')`
5. POST para `/message/sendMedia/Claude-assistente` com payload:
   ```json
   {
     "number": "120363396580969232@g.us",
     "mediatype": "document",
     "mimetype": "application/pdf",
     "caption": "...",
     "fileName": "...",
     "media": "<base64>"
   }
   ```

Quando rodando via n8n, o fluxo deve:
1. Receber webhook → identificar `/analise`
2. Acknowledge no WhatsApp ("⏳ Gerando relatório, aguarde…")
3. Buscar dados Meta Graph API (insights ad-level + campaign-level dos 8 accounts, período calculado)
4. Chamar Claude Anthropic API com instruções desta skill para análise
5. Gerar PDF (via puppeteer node ou serviço externo)
6. Enviar PDF via Evolution `/message/sendMedia`

## Observações

- Não incluir o dia atual no período analisado (mesmo que parcial)
- Anúncios pausados há mais de 3 dias podem ser ignorados na análise
- Se uma conta não teve atividade no período, mencionar brevemente em vez de omitir totalmente
- O PDF deve ser legível em telas de celular (fontes 11-13pt, espaçamento generoso, quebras de página entre seções)
