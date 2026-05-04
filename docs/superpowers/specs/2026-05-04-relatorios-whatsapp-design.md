# Relatórios Meta Ads via WhatsApp — Design

**Data:** 2026-05-04
**Autor:** Marcos Vinicius (Hurtz)
**Estado:** Aprovado — pronto para implementação
**Próximo passo:** writing-plans

---

## 1. Objetivo

Automatizar o envio de relatórios diários e semanais de campanhas Meta Ads via WhatsApp, no formato textual já validado, filtrados pelas contas em que **Marcos Vinicius ("Vinicius")** está atribuído como gestor numa planilha Google Sheets externa.

O sistema também oferece um dashboard web para envio manual sob demanda (escolher conta + período + clicar para enviar).

## 2. Escopo

### Em escopo

- Dashboard Next.js mostrando as contas atribuídas ao gestor logado, com botão de envio manual.
- Endpoint de envio manual: `POST /api/enviar-agora`.
- Cron diário (08:00 BRT) que envia o relatório do dia anterior das contas atribuídas.
- Cron semanal (segunda-feira 08:00 BRT) que envia o relatório de seg→dom da semana anterior.
- Integração com Meta Graph API (já em uso).
- Integração com Google Sheets via Service Account (leitura, planilha de terceiros).
- Integração com Evolution API (instância "Vinicius" na VPS `161.97.148.99:8080`).
- Tratamento de falhas com mensagem-resumo no WhatsApp em caso de erro.
- Deploy na Vercel (free tier) com cron jobs nativos.

### Fora de escopo (não fazer agora)

- Múltiplos gestores/usuários (login, autenticação multi-tenant).
- Persistência em banco de dados (sem histórico estruturado).
- Gráficos no relatório (apenas texto formatado).
- Comparativos automáticos (semana vs semana, mês vs mês).
- Alertas automáticos por anomalia (CPL acima de X, gasto acima de Y).
- Escrita na planilha de clientes (apenas leitura).

## 3. Formato do relatório

Mantém o formato textual validado em conversa anterior:

```
RODLÍDER - 20 de abril ao dia 27 de abril

IMÓVEL
LEADS: 169
Custo por Leads: R$ 2,65

CRÉDITO RURAL
LEADS: 75
Custo por Leads: R$ 2,18

VAGA
LEADS: 13
Custo por Leads: R$ 6,68

Valor Gasto: R$ 697,68
```

**Regras de extração:**

- A categoria é extraída do nome da campanha removendo prefixo numérico (`^\d+\s*-\s*`) e pegando o primeiro segmento antes do próximo ` - `.
- Aliases conhecidos:
  - `IMÓVEIS` → `IMÓVEL`
  - `VEÍCULOS` → `VEÍCULO`
  - `VAGA DE EMPREGO` → `VAGA`
- Métrica de leads usa `onsite_conversion.lead_grouped` (mesma que o Ads Manager exibe), com fallback para `lead`, `onsite_conversion.lead`, `offsite_conversion.fb_pixel_lead`.
- Categorias com 0 leads e R$ 0 gastos são omitidas.
- Categorias são ordenadas por número de leads (decrescente).
- Total gasto é a soma de `spend` de todas as campanhas no período.

## 4. Arquitetura

### Diagrama de componentes

```
┌──────────────────┐
│  Vercel Cron     │
│  (08:00 BRT)     │
└────────┬─────────┘
         │ HTTP
         ▼
┌────────────────────┐    ┌──────────────────┐
│  Next.js App       │───▶│  Meta Graph API  │
│  (Vercel Hobby)    │    └──────────────────┘
│                    │
│  • Dashboard       │    ┌──────────────────┐
│  • API routes      │───▶│  Google Sheets   │
│  • Cron handlers   │    └──────────────────┘
│                    │
└────────┬───────────┘    ┌──────────────────┐
         │           ────▶│  Evolution API   │───▶ WhatsApp
         │                │  (VPS Marcos)    │
         └────────────────┘                  │
                          └──────────────────┘
```

### Componentes (módulos)

| Arquivo | Responsabilidade | I/O |
|---|---|---|
| `lib/meta-ads.ts` | Cliente da Graph API (já existe, refatorar) | Externo |
| `lib/planilha-clientes.ts` | Lê planilha Sheets via Service Account, filtra por gestor | Externo |
| `lib/whatsapp.ts` | Envia texto via Evolution API com retry | Externo |
| `lib/gerar-relatorio.ts` | Lógica pura: campanhas → string formatada | Puro |
| `lib/calcular-periodo.ts` | Funções `ontem()` e `semanaPassada()` em fuso BRT | Puro |
| `lib/enviar-relatorios.ts` | Orquestrador: lê planilha → busca Meta → gera → envia | Cola |
| `app/api/automatico/diario/route.ts` | Handler do cron diário | Endpoint |
| `app/api/automatico/semanal/route.ts` | Handler do cron semanal | Endpoint |
| `app/api/enviar-agora/route.ts` | Handler de envio manual via dashboard | Endpoint |
| `app/page.tsx` | Dashboard com lista de contas + form (refatorar existente) | UI |
| `vercel.ts` | Configuração de cron jobs | Config |

**Princípio de isolamento:** lógica pura (`gerar-relatorio.ts`, `calcular-periodo.ts`) não tem I/O e é testável com `node --test`. Os clientes (`meta-ads.ts`, `planilha-clientes.ts`, `whatsapp.ts`) só falam com APIs externas. O orquestrador (`enviar-relatorios.ts`) é o único que combina tudo.

## 5. Fluxos de dados

### Fluxo A — Cron diário (08:00 BRT)

1. Vercel Cron chama `POST /api/automatico/diario` com header `Authorization: Bearer <CRON_SECRET>`.
2. Handler valida o header. Se inválido, retorna `401`.
3. Handler chama `enviarRelatorios({ gestor: "Vinicius", periodo: "ontem" })`:
   1. `calcular-periodo.ts → ontem()` → `{ since, until }` em BRT
   2. `planilha-clientes.ts → getContasDoGestor("Vinicius")` → lista filtrada
   3. **Em paralelo** para cada conta:
      a. `meta-ads.ts → listCampaignsWithInsights(accountId, since, until)`
      b. `gerar-relatorio.ts → gerarRelatorio({ contaNome, campanhas, since, until })` → texto
      c. `whatsapp.ts → enviarMensagem(WPP_DESTINO, texto)` (3 retries com backoff)
      d. Coleta `{ ok: true/false, accountId, error? }`
   4. Monta resumo: `"✅ N enviados / ❌ M falhou"`. Se houver falhas, envia 1 mensagem-resumo extra.
4. Handler retorna `{ ok: true, enviados, falhas }`.

### Fluxo B — Cron semanal (segunda 08:00 BRT)

Idêntico ao Fluxo A, exceto que o passo `1` chama `semanaPassada()` em vez de `ontem()`. Toda lógica restante é compartilhada via `enviarRelatorios()`.

### Fluxo C — Envio manual (dashboard)

1. Usuário acessa o dashboard (URL Vercel) e vê lista filtrada por gestor.
2. Escolhe conta, intervalo de datas, clica "Enviar pro WhatsApp".
3. Browser chama `POST /api/enviar-agora` com `{ accountId, since, until }`.
4. Handler valida payload e executa: `meta-ads → gerar-relatorio → whatsapp` (sem ler planilha — conta já foi escolhida).
5. Retorna `{ ok, mensagem }`. Dashboard mostra "✅ Enviado" ou "❌ Erro: ...".

## 6. Estrutura da planilha (Google Sheets)

- **Aba:** `controle de tráfego(clientes)`
- **ID da planilha:** definido em `GOOGLE_SHEETS_ID` (extraído da URL pelo usuário)
- **Acesso:** Service Account `akash-104@akash-495301.iam.gserviceaccount.com` com permissão de **Leitor**.
- **Estrutura esperada (a confirmar quando o acesso for liberado):**
  - Coluna com **nome do cliente / conta**
  - Coluna com **ID da conta de anúncio** (formato `act_xxxxxxxxxx`) — necessária para mapear pra Meta Ads
  - Coluna com **nome do gestor responsável**
- **Ajuste no `lib/planilha-clientes.ts`:** mapeamento de colunas configurável via constantes no topo do arquivo (`COLUNA_GESTOR`, `COLUNA_ACCOUNT_ID`, `COLUNA_NOME`). Caso a estrutura real difira, basta ajustar essas constantes.

## 7. Variáveis de ambiente

Todas em `.env.local` (dev) e Project Settings da Vercel (prod):

| Variável | Descrição |
|---|---|
| `META_ACCESS_TOKEN` | Token Meta Ads (System User recomendado em produção) |
| `META_GRAPH_VERSION` | Versão da Graph API (ex: `v21.0`) |
| `EVOLUTION_URL` | Base URL da Evolution (`http://161.97.148.99:8080`) |
| `EVOLUTION_API_KEY` | Apikey global da Evolution |
| `EVOLUTION_INSTANCE` | Nome da instância (`Vinicius`) |
| `WPP_DESTINO` | Número destino no formato internacional (`5594999086403`) |
| `GOOGLE_SHEETS_ID` | ID da planilha (extraído da URL do Sheets) |
| `GOOGLE_SHEETS_ABA` | Nome da aba (`controle de tráfego(clientes)`) |
| `GOOGLE_SHEETS_GESTOR` | Nome do gestor a filtrar (`Vinicius`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Conteúdo do JSON da chave da Service Account (1 linha minificada) |
| `CRON_SECRET` | Token aleatório para autenticar chamadas do Vercel Cron |

## 8. Tratamento de erros

| Cenário | Comportamento |
|---|---|
| Token Meta inválido (401) | Loga erro, envia WhatsApp avisando expiração |
| Evolution offline (`state: close`) | Verifica antes de enviar; se offline, **não envia** e loga (pra evitar fila falha) |
| Conta sem dados no período | Envia mensagem com texto "Sem campanhas ativas no período de X a Y" |
| Planilha vazia / coluna inexistente | Envia WhatsApp avisando que a estrutura mudou |
| Erro Meta numa conta específica | Continua as outras; resumo no final menciona quais falharam |
| Erro Evolution num envio específico | Retry 3x com backoff (1s, 3s, 9s); se falhar todas, loga e segue |

**Princípio:** uma conta com problema **nunca** derruba o relatório das outras. Toda falha é visível.

## 9. Segurança

- Endpoints `/api/automatico/*` exigem header `Authorization: Bearer <CRON_SECRET>`. A Vercel envia automaticamente. Sem o header, retorna 401.
- `/api/enviar-agora` em fase 1 fica sem login (URL Vercel privada por obscuridade). Fase 2 pode adicionar Sign in with Vercel ou Clerk se necessário.
- Service Account JSON, tokens e chaves nunca vão pro repositório (`.gitignore` já protege `.env*.local`).
- Service Account tem permissão de **Leitor apenas** na planilha — sem risco de alteração acidental.

## 10. Testes

- **Unitários** com `node --test`:
  - `lib/calcular-periodo.test.ts` — valida `ontem()` e `semanaPassada()` em diferentes datas (incluindo virada de mês/ano e DST)
  - `lib/gerar-relatorio.test.ts` — valida parsing de categoria, agregação por categoria, formato do texto final
- **Smoke test manual** end-to-end:
  - Antes de habilitar cron na Vercel, chamar `POST /api/automatico/diario` manualmente com `Authorization: Bearer $CRON_SECRET` e verificar mensagens recebidas no WhatsApp.
- Sem mocks de APIs externas — para o volume e perfil de uso (1 usuário, ~8 envios/dia), smoke test cobre.

## 11. Observabilidade

- Logs nativos da Vercel (`Project → Logs`, retenção 4h no plano Hobby).
- Cada execução de cron loga linha de início e fim:
  - Início: `[cron-diario] start | gestor=Vinicius | contas=8 | periodo=2026-05-03/2026-05-03`
  - Fim: `[cron-diario] done | 5.2s | ok=8 | falhas=0`
- Erros via `console.error` aparecem destacados.
- Vercel Observability (free tier) pode ser plugado depois se for preciso histórico longo.

## 12. Deploy

- Repositório: GitHub privado `diretor-de-projetos`
- Plataforma: Vercel Hobby (gratuito)
- Project ID Vercel: `prj_FH7Qb0dgTmXa80em1PvLqAvoXYqE`
- Branch principal: `main` (deploy automático em cada push)
- Cron jobs configurados em `vercel.ts`:
  - `/api/automatico/diario` → `0 11 * * *` (08:00 BRT = 11:00 UTC)
  - `/api/automatico/semanal` → `0 11 * * 1` (segunda 08:00 BRT)

## 13. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Token Meta de usuário (60 dias) expira | Documentar troca para System User Token (longa duração) na seção de manutenção do README |
| Estrutura da planilha mudar | Constantes de colunas no topo de `planilha-clientes.ts`; mensagem de WhatsApp avisa quando estrutura muda |
| Evolution API cair | Retry + alerta; envios falhados ficam logados e podem ser disparados manualmente pelo dashboard |
| Limite de cron jobs no plano Hobby | Plano Hobby permite até 2 cron jobs por projeto. Estamos usando exatamente 2 (diário + semanal). Sem margem para um terceiro cron sem upgrade. |
| Vazamento da chave Service Account | JSON está em env var (não commitado), Service Account tem só Leitor na planilha; rotação de chave em < 5 min se necessário |

## 14. Critérios de aceitação

- [ ] Cron diário às 08:00 BRT envia 1 mensagem por conta atribuída ao gestor "Vinicius" no número `5594999086403`.
- [ ] Cron semanal toda segunda às 08:00 BRT envia 1 mensagem por conta com dados de seg→dom da semana anterior.
- [ ] Dashboard lista as contas filtradas pelo gestor e permite envio manual com seleção de período.
- [ ] Mensagem segue formato validado (categoria → leads → CPL → total gasto).
- [ ] Falha em uma conta não afeta as outras; erro é reportado em mensagem-resumo.
- [ ] `.env.local` e arquivos de credenciais nunca no repositório (validar no GitHub público).
- [ ] Deploy na Vercel funciona via push para `main`.
