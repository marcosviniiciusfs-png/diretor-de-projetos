import { NextResponse } from "next/server";
import { getActiveToken } from "@/lib/profiles";
import {
  getAccountDailySpend,
  getCampaignInsightsRange,
  leadCounts,
  listAdAccounts,
  type ActionValue,
} from "@/lib/meta-ads";

export const dynamic = "force-dynamic";

const CATEGORY_ORDER = [
  "IMÓVEL",
  "CARRO",
  "CAMINHÃO",
  "MOTO",
  "MAQUINÁRIO",
  "VAGA DE EMPREGO",
  "CLIENTE CONTEMPLADO",
  "SERVIÇO",
  "OUTROS",
] as const;

type Category = (typeof CATEGORY_ORDER)[number];

type TypeLabel = "WHATSAPP" | "FORMULÁRIO" | "CONVERSÃO PERSONALIZADA" | "ENGAJAMENTO";

type Group = {
  category: Category;
  city: string | null;
  type: TypeLabel;
  leads: number;
  spendWithLeads: number;
};

type AccountReport = {
  accountId: string;
  accountName: string;
  since: string;
  until: string;
  groups: Group[];
  totalSpend: number;
};

function detectCity(name: string): string | null {
  const u = name.toUpperCase();
  if (u.includes("CANAÃ") || u.includes("CANAA")) return "Canaã dos Carajás";
  if (u.includes("PARAUPEBAS") || u.includes("PARAUAPEBAS")) return "Parauapebas";
  if (u.includes("POÇOS DE CALDAS") || u.includes("POCOS DE CALDAS")) return "Poços de Caldas";
  if (u.includes("BRASÍLIA") || u.includes("BRASILIA")) return "Brasília";
  if (u.includes("RIO BRANCO")) return "Rio Branco";
  if (u.includes("SENHOR DO BONFIM")) return "Senhor do Bonfim";
  if (u.includes("NATAL")) return "Natal";
  if (u.includes("MOSSORÓ") || u.includes("MOSSORO")) return "Mossoró";
  if (u.includes("CASTANHAL")) return "Castanhal";
  if (u.includes("ITABERABA")) return "Itaberaba";
  if (u.includes("ELDORADO")) return "Eldorado dos Carajás";
  if (u.includes("CURITIBA")) return "Curitiba";
  return null;
}

function categorize(name: string): Category {
  const u = name.toUpperCase();
  if (u.includes("CLIENTE CONTEMPLADO")) return "CLIENTE CONTEMPLADO";
  if (u.includes("CAMINH")) return "CAMINHÃO";
  if (u.includes("MOTO")) return "MOTO";
  if (u.includes("MAQUINARIO") || u.includes("MAQUINÁRIO")) return "MAQUINÁRIO";
  if (u.includes("VAGA")) return "VAGA DE EMPREGO";
  if (u.includes("VEICULO") || u.includes("VEÍCULO") || u.includes("CARRO")) return "CARRO";
  if (u.includes("IMOVEL") || u.includes("IMÓVEL") || u.includes("TERRENO")) return "IMÓVEL";
  if (
    u.includes("VARIZES") ||
    u.includes("CLÍNIC") ||
    u.includes("CLINIC") ||
    u.includes("CONSULTÓRIO") ||
    u.includes("CONSULTORIO") ||
    /\bDR[A]?\./.test(u)
  ) {
    return "SERVIÇO";
  }
  return "OUTROS";
}

/**
 * Decide o tipo da campanha (label exibido + qual contagem de leads usar).
 *
 * Ordem de prioridade (regra do projeto, ver memory/classificacao_tipo_campanha.md):
 *   1. Nome contém WHATSAPP → WHATSAPP (messaging_conversation_started)
 *   2. Nome contém CLIENTE CONTEMPLADO → ENGAJAMENTO (sem leads)
 *   3. Nome contém FORMULARIO/FORMULÁRIO → FORMULÁRIO (lead_grouped)
 *   4. Nome contém SIMULADOR/SIMULEAD → CONVERSÃO PERSONALIZADA (custom pixel)
 *   5. Fallback: usa a contagem real (qual action_type tem o maior valor).
 *
 * Quando o nome casa numa regra mas o action_type esperado vem zerado, ainda
 * faz fallback para a maior contagem real — evita reportar 0 leads quando
 * o anúncio gerou conversões mas o nome não bate exatamente com a heurística.
 */
function classifyCampaign(
  name: string,
  actions: ActionValue[] | undefined,
): { label: TypeLabel; leads: number } {
  const u = name.toUpperCase();
  const counts = leadCounts(actions ?? []);

  if (u.includes("CLIENTE CONTEMPLADO")) {
    return { label: "ENGAJAMENTO", leads: 0 };
  }

  if (u.includes("WHATSAPP")) {
    if (counts.whatsapp > 0) return { label: "WHATSAPP", leads: counts.whatsapp };
  }
  if (u.includes("FORMULARIO") || u.includes("FORMULÁRIO")) {
    if (counts.form > 0 || (counts.pixel === 0 && counts.whatsapp === 0)) {
      return { label: "FORMULÁRIO", leads: counts.form };
    }
  }
  if (u.includes("SIMULADOR") || u.includes("SIMULEAD")) {
    if (counts.pixel > 0 || (counts.form === 0 && counts.whatsapp === 0)) {
      return { label: "CONVERSÃO PERSONALIZADA", leads: counts.pixel };
    }
  }

  // Fallback por presença real das actions: pega a fonte com mais leads.
  const best = Math.max(counts.whatsapp, counts.form, counts.pixel);
  if (best === 0) {
    if (u.includes("WHATSAPP")) return { label: "WHATSAPP", leads: 0 };
    if (u.includes("SIMULADOR") || u.includes("SIMULEAD")) {
      return { label: "CONVERSÃO PERSONALIZADA", leads: 0 };
    }
    return { label: "FORMULÁRIO", leads: 0 };
  }
  if (best === counts.whatsapp) return { label: "WHATSAPP", leads: counts.whatsapp };
  if (best === counts.pixel) return { label: "CONVERSÃO PERSONALIZADA", leads: counts.pixel };
  return { label: "FORMULÁRIO", leads: counts.form };
}

function fmtBRL(n: number): string {
  return "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function lastSpendDate(
  daily: { date: string; spend: number }[],
  fallback: string,
): string {
  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].spend >= 1) return sorted[i].date;
  }
  return sorted.length > 0 ? sorted[sorted.length - 1].date : fallback;
}

async function buildAccountReport(
  token: string,
  accountId: string,
  accountName: string,
  since: string,
  until: string,
): Promise<AccountReport | null> {
  const [campaigns, daily] = await Promise.all([
    getCampaignInsightsRange(accountId, token, since, until),
    getAccountDailySpend(accountId, token, since, until).catch(() => []),
  ]);

  const groupsMap = new Map<string, Group>();
  let totalSpend = 0;

  for (const c of campaigns) {
    const spend = Number(c.spend ?? 0);
    if (spend <= 0) continue;
    totalSpend += spend;

    const category = categorize(c.campaign_name);
    const city = detectCity(c.campaign_name);
    const { label, leads } = classifyCampaign(c.campaign_name, c.actions);

    const key = `${category}|${city ?? ""}|${label}`;
    const existing = groupsMap.get(key);
    if (existing) {
      existing.leads += leads;
      if (leads > 0) existing.spendWithLeads += spend;
    } else {
      groupsMap.set(key, {
        category,
        city,
        type: label,
        leads,
        spendWithLeads: leads > 0 ? spend : 0,
      });
    }
  }

  if (totalSpend < 1) return null;

  const groups = Array.from(groupsMap.values()).sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.category);
    const bi = CATEGORY_ORDER.indexOf(b.category);
    if (ai !== bi) return ai - bi;
    return b.leads - a.leads;
  });

  const accUntil = lastSpendDate(daily, until);

  return {
    accountId,
    accountName,
    since,
    until: accUntil,
    groups,
    totalSpend,
  };
}

function renderReportText(reports: AccountReport[], since: string, until: string): string {
  const lines: string[] = [];
  lines.push("Relatório Meta Ads");
  lines.push(`Período: ${fmtDate(since)} a ${fmtDate(until)}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  let grandTotal = 0;

  for (const r of reports) {
    grandTotal += r.totalSpend;
    lines.push(`${r.accountName} - ${fmtDate(r.since)} a ${fmtDate(r.until)}`);
    lines.push("");

    for (const g of r.groups) {
      const titulo = g.city ? `${g.category} - ${g.city} - ${g.type}` : `${g.category} - ${g.type}`;
      const cpl = g.leads > 0 ? fmtBRL(g.spendWithLeads / g.leads) : "—";
      lines.push(titulo);
      lines.push(`LEADS: ${g.leads}`);
      lines.push(`Custo por lead: ${cpl}`);
      lines.push("");
    }

    lines.push(`Valor gasto total: ${fmtBRL(r.totalSpend)}`);
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  if (reports.length > 1) {
    lines.push("");
    lines.push(`Gasto total geral consolidado: ${fmtBRL(grandTotal)}`);
  }

  return lines.join("\n");
}

async function renderReportPdf(text: string): Promise<Buffer> {
  const { renderToBuffer, Document, Page, Text, StyleSheet } = await import(
    "@react-pdf/renderer"
  );
  const React = await import("react");

  const styles = StyleSheet.create({
    page: {
      paddingTop: 56,
      paddingBottom: 56,
      paddingHorizontal: 56,
      fontSize: 12,
      fontFamily: "Helvetica",
      color: "#000000",
      lineHeight: 1.5,
    },
  });

  const doc = React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      ...text.split("\n").map((line, i) =>
        React.createElement(Text, { key: i }, line.length === 0 ? " " : line),
      ),
    ),
  );

  return await renderToBuffer(doc);
}

function renderReportCsv(reports: AccountReport[], since: string, until: string): string {
  const header = ["Conta", "Categoria", "Cidade", "Tipo", "Leads", "Custo por lead (R$)", "Gasto com leads (R$)"];
  const lines = [header.join(",")];
  for (const r of reports) {
    for (const g of r.groups) {
      const cpl = g.leads > 0 ? (g.spendWithLeads / g.leads).toFixed(2) : "";
      lines.push(
        [
          csvEscape(r.accountName),
          csvEscape(g.category),
          csvEscape(g.city ?? ""),
          csvEscape(g.type),
          String(g.leads),
          cpl,
          g.spendWithLeads.toFixed(2),
        ].join(","),
      );
    }
    lines.push(
      [
        csvEscape(r.accountName),
        "TOTAL",
        "",
        "",
        "",
        "",
        r.totalSpend.toFixed(2),
      ].join(","),
    );
  }
  lines.push("");
  lines.push(`# Periodo: ${since} a ${until}`);
  return "﻿" + lines.join("\n");
}

function csvEscape(v: string): string {
  if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

function parseParams(req: Request) {
  const url = new URL(req.url);
  const since = url.searchParams.get("since");
  const until = url.searchParams.get("until");
  const format = (url.searchParams.get("format") ?? "csv").toLowerCase();
  const accounts = url.searchParams.getAll("account");
  return { since, until, format, accounts };
}

export async function GET(req: Request) {
  const { since, until, format, accounts } = parseParams(req);
  if (!since || !until) {
    return NextResponse.json({ error: "since e until obrigatorios" }, { status: 400 });
  }
  if (accounts.length === 0) {
    return NextResponse.json({ error: "selecione ao menos uma conta" }, { status: 400 });
  }

  const { profile, token } = await getActiveToken();
  if (!token) {
    return NextResponse.json(
      { error: `Token do perfil ${profile.name} nao configurado` },
      { status: 400 },
    );
  }

  try {
    const all = await listAdAccounts(token);
    const byId = new Map(all.map((a) => [a.id, a]));
    const reports = (
      await Promise.all(
        accounts.map(async (id) => {
          const acc = byId.get(id);
          if (!acc) return null;
          return buildAccountReport(token, id, acc.name, since, until);
        }),
      )
    ).filter((r): r is AccountReport => r !== null);

    if (format === "pdf") {
      const text = renderReportText(reports, since, until);
      const pdf = await renderReportPdf(text);
      return new NextResponse(new Uint8Array(pdf), {
        status: 200,
        headers: {
          "content-type": "application/pdf",
          "content-disposition": `attachment; filename="relatorio-${since}_${until}.pdf"`,
        },
      });
    }

    if (format === "txt") {
      const text = renderReportText(reports, since, until);
      return new NextResponse(text, {
        status: 200,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "content-disposition": `attachment; filename="relatorio-${since}_${until}.txt"`,
        },
      });
    }

    const csv = renderReportCsv(reports, since, until);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="relatorio-${since}_${until}.csv"`,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
