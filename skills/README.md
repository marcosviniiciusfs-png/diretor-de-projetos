# Skills — Hurtz Space

Pasta com as skills (procedimentos automatizados) que o usuário criou para serem disparadas via comandos no WhatsApp. Cada skill mora em sua própria subpasta com um `SKILL.md` descrevendo gatilho, comportamento e entregáveis.

## Convenção

```
skills/
├── README.md             ← este arquivo
├── analise/
│   └── SKILL.md          ← especificação do comando /analise
├── relatorio/
│   └── SKILL.md          ← especificação do comando /relatorio
└── <proxima-skill>/
    └── SKILL.md
```

## Skills atuais

| Comando | Descrição | Status |
|---|---|---|
| `/analise` | Análise comparativa de performance Meta Ads dos últimos 3 dias (excluindo hoje), com top anúncios e recomendações, em PDF. | Ativa |
| `/relatorio` | Relatório operacional simples (LEADS, CPL e gasto por conta) em PDF. Suporta período custom e filtro por conta. | Ativa |

## Como adicionar uma nova skill

1. Criar subpasta `skills/<nome-da-skill>/`
2. Criar `SKILL.md` dentro com seções: Gatilho, Comportamento, Dados de entrada, Saída, Implementação técnica
3. Atualizar a tabela acima
4. Se for disparada por WhatsApp, registrar o comando no fluxo n8n correspondente
