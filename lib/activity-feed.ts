import { listProfiles, type ProfileId } from "./profiles";

export type ActivityType = "relatorio" | "analise" | "meta" | "alerta";

export type ActivityEvent = {
  id: string;
  ts: number;
  hhmmss: string;
  type: ActivityType;
  profile: ProfileId;
  profileName: string;
  description: string;
};

const TEMPLATES: Record<ActivityType, string[]> = {
  relatorio: [
    "Relatório /relatorio gerado para {acc}",
    "PDF semanal enviado ao grupo {acc}",
    "Resumo diário de {acc} entregue no WhatsApp",
  ],
  analise: [
    "Análise comparativa 3d concluída em {acc}",
    "Top 3 anúncios identificados em {acc}",
    "Connect Rate recalculado para {acc}",
  ],
  meta: [
    "Meta de leads batida em {acc}",
    "{acc} atingiu 80% do orçamento mensal",
    "Nova baseline de CPL definida para {acc}",
  ],
  alerta: [
    "CPL acima do limite em {acc}",
    "Queda de CTR detectada em {acc}",
    "Conta {acc} sem entrega há 24h",
  ],
};

/**
 * Lista de contas usadas para popular o feed fictício de "Atividade ao vivo".
 * Pode ser sobrescrita por perfil — perfis novos automaticamente usam a lista
 * genérica abaixo sem precisar de configuração extra.
 */
const ACCOUNTS_BY_PROFILE: Record<string, string[]> = {
  mateus: ["Certicon", "Investbens", "Topázio", "Malta", "Progresso", "Ribeiro"],
  marcos: ["B2 Investimento", "KR Empreendimentos", "Líder", "Imperium"],
  kerlys: ["PROMOVE RN", "Dr Alan", "Dra Sarah", "Credice"],
};

const DEFAULT_ACCOUNTS = ["Conta A", "Conta B", "Conta C", "Conta D"];

function accountsFor(profileId: ProfileId): string[] {
  return ACCOUNTS_BY_PROFILE[profileId] ?? DEFAULT_ACCOUNTS;
}

function nameFor(profileId: ProfileId): string {
  return listProfiles().find((p) => p.id === profileId)?.name ?? profileId;
}

function formatHhmmss(d = new Date()): string {
  return d.toTimeString().slice(0, 8);
}

let counter = 0;
function nextId() {
  counter += 1;
  return `${Date.now().toString(36)}-${counter}`;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateEvent(profileId: ProfileId, ts = Date.now()): ActivityEvent {
  const type = pick<ActivityType>(["relatorio", "analise", "meta", "alerta"]);
  const acc = pick(accountsFor(profileId));
  const tmpl = pick(TEMPLATES[type]);
  return {
    id: nextId(),
    ts,
    hhmmss: formatHhmmss(new Date(ts)),
    type,
    profile: profileId,
    profileName: nameFor(profileId),
    description: tmpl.replace("{acc}", acc),
  };
}

export function generateBacklog(profileId: ProfileId, count = 8): ActivityEvent[] {
  const now = Date.now();
  const out: ActivityEvent[] = [];
  for (let i = 0; i < count; i += 1) {
    const ts = now - i * 1000 * (5 + Math.floor(Math.random() * 25));
    out.push(generateEvent(profileId, ts));
  }
  return out.sort((a, b) => b.ts - a.ts);
}
