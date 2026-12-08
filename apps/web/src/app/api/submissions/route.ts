import { createHmac } from "node:crypto";
import { createLimiter, createStore, loadPool } from "@/lib/server/db";
import { clientIpFrom } from "@/lib/server/ip";
import { DEFAULT_LIMITS, DEFAULT_MAX_BODY_BYTES, handleSubmission } from "@/lib/server/submissions/handler";
import type { HandlerConfig, HandlerRequest } from "@/lib/server/submissions/handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function config(): HandlerConfig {
  return {
    allowedOrigins: (process.env.SITE_ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    antispamSecret: process.env.ANTISPAM_SECRET || undefined,
    maxBodyBytes: DEFAULT_MAX_BODY_BYTES,
    limits: DEFAULT_LIMITS,
    hmac: (secret, value) => createHmac("sha256", secret).update(value).digest(),
  };
}

// Só POST é exportado: o Next responde 405 aos restantes métodos.
export async function POST(request: Request): Promise<Response> {
  const req: HandlerRequest = {
    method: request.method,
    header: (n) => request.headers.get(n),
    clientIp: clientIpFrom((n) => request.headers.get(n), process.env.TRUSTED_IP_HEADER),
    async readText(maxBytes) {
      const reader = request.body?.getReader();
      if (!reader) return "";
      const chunks: Uint8Array[] = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        chunks.push(value);
        if (total > maxBytes) {
          // o excesso fica incluído de propósito: o handler mede e responde 413
          await reader.cancel();
          break;
        }
      }
      return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks));
    },
  };

  let pool;
  try {
    pool = await loadPool();
  } catch (e) {
    const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: unknown }).code) : "unknown";
    console.error(JSON.stringify({ event: "db_unavailable", code }));
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "30" } });
  }

  const out = await handleSubmission(req, {
    store: createStore(pool),
    limiter: createLimiter(pool),
    config: config(),
    log: (event, fields) => console.info(JSON.stringify({ event, ...fields })),
  });
  return Response.json(out.body, { status: out.status, headers: out.headers });
}
