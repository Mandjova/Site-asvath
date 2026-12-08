import { CSP_MAX_BYTES, summarizeCspReport } from "@/lib/server/csp-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Recolhe relatórios CSP (modo Report-Only). Corpo limitado; só regista um resumo sem dados pessoais.
export async function POST(request: Request): Promise<Response> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > CSP_MAX_BYTES) return new Response(null, { status: 413 });
  let text = "";
  try {
    text = (await request.text()).slice(0, CSP_MAX_BYTES);
  } catch {
    return new Response(null, { status: 400 });
  }
  try {
    for (const s of summarizeCspReport(JSON.parse(text))) console.info(JSON.stringify({ event: "csp_violation", ...s }));
  } catch {
    /* relatório mal formado: ignorado */
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
