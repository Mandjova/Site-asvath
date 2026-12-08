/** Resume um relatório CSP guardando só o necessário (directiva, tipo de origem bloqueada, caminho). Sem query strings. */
export interface CspSummary { directive: string; blocked: string; path: string }

const MAX_BYTES = 8 * 1024;
export const CSP_MAX_BYTES = MAX_BYTES;

function originOrKind(u: unknown): string {
  if (typeof u !== "string" || u === "") return "unknown";
  if (["inline", "eval", "data", "blob", "self"].includes(u)) return u;
  try {
    const x = new URL(u);
    return x.protocol === "http:" || x.protocol === "https:" ? x.origin : x.protocol.replace(":", "");
  } catch {
    return "unknown";
  }
}

function pathOf(u: unknown): string {
  if (typeof u !== "string") return "unknown";
  try {
    return new URL(u).pathname.slice(0, 120);
  } catch {
    return "unknown";
  }
}

export function summarizeCspReport(body: unknown): CspSummary[] {
  const items = Array.isArray(body) ? body : [body];
  const out: CspSummary[] = [];
  for (const it of items.slice(0, 10)) {
    if (typeof it !== "object" || it === null) continue;
    const r = it as Record<string, unknown>;
    const d = (typeof r.body === "object" && r.body !== null ? r.body : (r["csp-report"] ?? r)) as Record<string, unknown>;
    const directive = String(d["effective-directive"] ?? d.effectiveDirective ?? d["violated-directive"] ?? "unknown").split(" ")[0]!.slice(0, 40);
    out.push({ directive, blocked: originOrKind(d["blocked-uri"] ?? d.blockedURL), path: pathOf(d["document-uri"] ?? d.documentURL) });
  }
  return out;
}
