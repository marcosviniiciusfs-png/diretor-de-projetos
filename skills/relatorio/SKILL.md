---
name: relatorio
trigger: /relatorio
description: Relatório de performance Meta Ads em PDF no formato simples (LEADS, CPL e gasto total por conta), entregue no grupo do WhatsApp. Suporta período custom e filtro por conta(s).
---

# Skill: /relatorio

Gera o **relatório operacional simples** (sem comparativo nem recomendações). É o "extrato" do período: para cada conta, lista as categorias com leads, CPL e gasto total. Entregue como PDF único no grupo.

> Não confundir com `/analise` — que produz uma análise comparativa profunda (semana atual vs anterior, top anúncios, recomendações). O `/relatorio` é puramente factual.

## Gatilho

Mensagem no WhatsApp enviada para a instância Evolution `Claude-assistente` começando com `/relatorio`. Pode ser disparada de qualquer chat — a entrega é sempre no grupo configurado.

### Sintaxe dos argumentos

```
/relatorio                                  → todas as 8 contas, últimos 7 dias completos
/relatorio <conta>                          → só essa conta, últimos 7 dias completos
/relatorio <conta> <YYYY-MM-DD> <YYYY-MM-DD> → só essa conta, período custom
/relatorio mensal <conta> <YYYY-MM>         → só essa conta, mês inteiro (ex.: 2026-04)
/relatorio mensal <YYYY-MM>                 → todas as contas, mês inteiro
```

`<conta>` aceita qualquer identificador único do nome (case-insensitive): `investbens`, `topazio`, `promove`, `malta`, `progresso`, `ribeiro`, `certicon`, `0044`. Se ambíguo (ex.: "certicon" bate com 2 contas), pedir desambiguação.

## Período padrão

- Sem argumento de data → **últimos 7 dias completos, excluindo o dia da solicitação**.
- `mensal <YYYY-MM>` → primeiro ao último dia do mês informado.
- Datas explícitas → usar `since`/`until` exatamente como passado.

## Contas no escopo

Mesmas 8 contas do `/analise`:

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

Manter essa ordem na saída quando houver mais de uma conta.

## Estrutura do PDF (saída)

Texto puro estilizado, fonte Arial 12pt, sem cores, sem tabelas, sem negrito. **O formato é fixo** — não inovar.

```
Relatório Meta Ads
Período: DD/MM/YYYY a DD/MM/YYYY

---

<NOME DA CONTA> - DD/MM/YYYY a DD/MM/YYYY

<CATEGORIA> - <TIPO>
LEADS: <n>
Custo por lead: R$ <x,xx>

<CATEGORIA> - <TIPO>
LEADS: <n>
Custo por lead: R$ <x,xx>
...

Valor gasto total: R$ <x,xx>

---

<próxima conta...>

---

Gasto total geral consolidado: R$ <x,xx>     ← apenas se >1 conta
```

### Categorias (pelo nome da campanha)

- `IMÓVEL` (contém "IMOVEL", "IMÓVEL" ou "TERRENO")
- `CARRO` (contém "VEICULO", "VEÍCULO" ou "CARRO")
- `CAMINHÃO` (contém "CAMINH")
- `MOTO` (contém "MOTO")
- `MAQUINÁRIO` (contém "MAQUINARIO" ou "MAQUINÁRIO")
- `VAGA DE EMPREGO` (contém "VAGA")
- `CLIENTE CONTEMPLADO` (contém "CLIENTE CONTEMPLADO")
- `SERVIÇO` (contém "VARIZES", "CLÍNIC", "CLINIC", "CONSULTÓRIO", "CONSULTORIO" ou prefixo de tratamento `DR.`/`DRA.`)
- `OUTROS` (não classificados)

Ordem de exibição: IMÓVEL → CARRO → CAMINHÃO → MOTO → MAQUINÁRIO → VAGA DE EMPREGO → CLIENTE CONTEMPLADO → SERVIÇO → OUTROS.

> **Histórico (12/05/2026):** as categorias `MAQUINÁRIO` e `SERVIÇO` foram adicionadas para cobrir campanhas que antes caíam em `OUTROS` — máquinas/equipamentos (ex.: campanhas `MAQUINARIO - FORMULARIO` da CA - Investbens) e clientes de serviços médicos (ex.: campanhas `DR. PAULO - MENSAGEM - WHATSAPP - PARAUAPEBAS` da CA - DR. PAULO MORAES). `TERRENO` virou alias de `IMÓVEL` (terreno é imóvel) para cobrir campanhas tipo `CAPTAÇÃO TERRENO - LEADS` (ex.: conta Captação de parceiros). A regra está implementada em [app/api/reports/route.ts](../../app/api/reports/route.ts) na função `categorize()`.

### Tipos (FORMULÁRIO / WHATSAPP / CONVERSÃO PERSONALIZADA / ENGAJAMENTO)

Decidir nesta ordem (regra do projeto, ver `memory/classificacao_tipo_campanha.md`):

1. Nome contém `WHATSAPP` → **WHATSAPP** (lead = `onsite_conversion.messaging_conversation_started_7d`)
2. Nome contém `CLIENTE CONTEMPLADO` → **ENGAJAMENTO** (lead = 0, mostrar "—" em CPL)
3. Nome contém `FORMULARIO`/`FORMULÁRIO` → **FORMULÁRIO** (lead = `onsite_conversion.lead_grouped`)
4. Nome contém `SIMULADOR`/`SIMULEAD` → **CONVERSÃO PERSONALIZADA** (lead = `offsite_conversion.fb_pixel_lead`)
5. Fallback: inferir pela presença das actions na mesma ordem acima.

### Cidade no título

Cidade só aparece se estiver **explícita no nome da campanha** (ver `memory/mapeamento_cidades_contas.md`). Sem cidade no nome → título é `CATEGORIA - TIPO`. Com cidade → `CATEGORIA - <Cidade> - TIPO`.

### CPL

`CPL = soma_gasto_dos_anuncios_com_lead / soma_de_leads`. Anúncios com 0 leads contam no `Valor gasto total`, mas **não** entram no numerador do CPL (regra usada nos relatórios anteriores em `build_simple_report.js`).

### Datas por conta

A linha `<NOME DA CONTA> - DD/MM/YYYY a DD/MM/YYYY` usa o início do período solicitado e o **último dia com gasto ≥ R$ 1,00** dentro desse período. Se a conta gastou todo o período, `until` = `until` solicitado.

## Entrega

- **Destino:** grupo `120363396580969232@g.us` na instância Evolution `Claude-assistente`.
- **Endpoint:** `POST http://161.97.148.99:8080/message/sendMedia/Claude-assistente`.
- **Payload:** `mediatype: "document"`, `mimetype: "application/pdf"`, PDF em base64 no campo `media`.
- **Filename:** `relatorio_meta_ads_<YYYY-MM-DD>_a_<YYYY-MM-DD>.pdf` (multi-conta) ou `relatorio_<slug-conta>_<YYYY-MM-DD>_a_<YYYY-MM-DD>.pdf` (conta única).
- **Caption:** `*Relatório Meta Ads* — <conta ou "todas as contas"> — DD/MM a DD/MM/YYYY`.

## Implementação técnica (referência)

Pipeline Node local que já existe no projeto raiz:

1. **Buscar dados Meta** — `mcp__meta-ads__get_insights` ou `mcp__meta-ads__bulk_get_insights` em nível `ad`, com `time_range: { since, until }`. Para conta única usar `get_insights` com `object_id: act_<id>`.
2. **Parsear** — agrupar por `(categoria, cidade?, tipo)` por conta. Ver lógica em [build_investbens_abril.js](../../build_investbens_abril.js) (caso conta única, mês fechado) e [build_simple_report.js](../../build_simple_report.js) (caso multi-conta, dados inline).
3. **HTML** — gerar `<pre>` com Arial 12pt (template já está nos dois scripts acima).
4. **PDF via Edge headless:** `msedge.exe --headless=new --disable-gpu --print-to-pdf="$TEMP/<arquivo>.pdf" --no-pdf-header-footer "file:///<html>"`. Edge não escreve direto na pasta sandboxed do projeto — gravar no `$TEMP` e copiar.
5. **Enviar** — POST em base64 para `/message/sendMedia/Claude-assistente`. Template em [send_simple_pdf.js](../../send_simple_pdf.js) e [send_investbens_abril.js](../../send_investbens_abril.js).

### Exemplo de execução completa (Investbens, abril/2026)

Já feita em 04/05/2026, arquivo: `relatorio_investbens_abril_2026.pdf` (id Evolution `3EB0B2F989A1BD0656AAE0`).

## Observações

- A resposta da Meta API em nível de anúncio pode estourar o limite de tokens da chamada MCP. Quando isso ocorre o resultado é salvo em arquivo e deve ser lido por script (Node lendo o JSON), não pelo modelo direto.
- Para o relatório padrão multi-conta, considerar usar `bulk_get_insights` para puxar as 8 contas em paralelo.
- Não incluir o dia atual no período padrão (mesmo que parcial).
- PDF deve ser legível em celular: Arial 12pt, espaçamento 1.5, margens A4 20mm.
