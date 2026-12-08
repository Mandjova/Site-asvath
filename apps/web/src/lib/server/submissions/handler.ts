/**
 * Fase 3 — tratamento de POST /api/submissions, independente do Next.js (dependências injectadas).
 * Regras: a base de dados é a fonte de verdade; 201 SÓ depois de a gravação ser confirmada;
 * falha de BD/limitador/configuração NUNCA gera 201; email não participa neste fluxo.
 * Os logs nunca contêm dados pessoais (só identificadores e códigos de evento).
 */
import { parseSubmissionBody } from "./parse.ts";
import type { SubmissionPayload } from "../../submission/contract.ts";

export interface StoredSubmission {
  id: string;
  category: "CONTACT_MESSAGE" | "QUOTE_REQUEST";
  receivedAt: Date;
  created: boolean;
}

export interface SubmissionStore {
  /** Grava (idempotente por clientSubmissionId). Lança se a gravação não for confirmada. */
  save(payload: SubmissionPayload): Promise<StoredSubmission>;
}

export interface RateLimiter {
  /** 0 = permitido; >0 = segundos a esperar. Lança em caso de falha do armazenamento. */
  consume(scope: string, keyHash: Buffer, windowSeconds: number, max: number): Promise<number>;
}

export interface HandlerConfig {
  /** Origens permitidas (esquema+host), ex.: "https://asvath.example". Vazio ⇒ só mesma origem pelo Host. */
  allowedOrigins: readonly string[];
  /** Segredo para o HMAC do IP. Ausente ⇒ 503 (nunca um valor por omissão fraco). */
  antispamSecret: string | undefined;
  maxBodyBytes: number;
  /** Janelas de limite (PROPOSTA; P17 pendente). */
  limits: ReadonlyArray<{ scope: string; windowSeconds: number; max: number }>;
  hmac: (secret: string, value: string) => Buffer;
}

export const DEFAULT_LIMITS = [
  { scope: "submit:10m", windowSeconds: 600, max: 5 },
  { scope: "submit:1d", windowSeconds: 86400, max: 30 },
] as const;
export const DEFAULT_MAX_BODY_BYTES = 16 * 1024;

export interface HandlerRequest {
  method: string;
  header(name: string): string | null;
  /** Lê o corpo como texto. O chamador não deve ler mais do que maxBodyBytes+1 bytes. */
  readText(maxBytes: number): Promise<string>;
  clientIp: string;
}

export interface HandlerResponse {
  status: number;
  body: unknown;
  headers: Record<string, string>;
}

export interface HandlerDeps {
  store: SubmissionStore;
  limiter: RateLimiter;
  config: HandlerConfig;
  log: (event: string, fields?: Record<string, string | number | boolean>) => void;
}

const base = { "Cache-Control": "no-store" } as const;
const res = (status: number, body: unknown, extra: Record<string, string> = {}): HandlerResponse => ({
  status,
  body,
  headers: { ...base, ...extra },
});

export function originAllowed(req: HandlerRequest, allowed: readonly string[]): boolean {
  const site = req.header("sec-fetch-site");
  if (site !== null && site !== "same-origin" && site !== "none") return false;
  const origin = req.header("origin");
  if (origin === null) return site !== null; // sem Origin só é aceite se o browser declarou Sec-Fetch-Site válido
  if (allowed.length > 0) return allowed.includes(origin);
  const host = req.header("x-forwarded-host") ?? req.header("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function handleSubmission(req: HandlerRequest, deps: HandlerDeps): Promise<HandlerResponse> {
  const { config, log } = deps;

  if (req.method !== "POST") return res(405, { error: "method_not_allowed" }, { Allow: "POST" });
  if (!config.antispamSecret) {
    log("config_missing", { what: "ANTISPAM_SECRET" });
    return res(503, { error: "unavailable" });
  }
  if (!originAllowed(req, config.allowedOrigins)) {
    log("origin_rejected");
    return res(403, { error: "forbidden" });
  }
  const ct = (req.header("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  if (ct !== "application/json") return res(415, { error: "unsupported_media_type" });
  const declared = Number(req.header("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > config.maxBodyBytes) return res(413, { error: "payload_too_large" });

  // Limite de utilização ANTES de processar o corpo (também conta pedidos de bots/honeypot).
  const keyHash = config.hmac(config.antispamSecret, req.clientIp);
  try {
    for (const l of config.limits) {
      const wait = await deps.limiter.consume(l.scope, keyHash, l.windowSeconds, l.max);
      if (wait > 0) {
        log("rate_limited", { scope: l.scope });
        return res(429, { error: "rate_limited" }, { "Retry-After": String(wait) });
      }
    }
  } catch {
    log("limiter_failure");
    return res(503, { error: "unavailable" });
  }

  let text: string;
  try {
    text = await req.readText(config.maxBodyBytes + 1);
  } catch {
    return res(400, { error: "bad_request" });
  }
  if (new TextEncoder().encode(text).length > config.maxBodyBytes) return res(413, { error: "payload_too_large" });

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return res(400, { error: "bad_request" });
  }

  const parsed = parseSubmissionBody(json);
  if (!parsed.ok) {
    if (parsed.kind === "invalid") return res(422, { errors: parsed.errors });
    if (parsed.kind === "honeypot") log("honeypot_hit"); // resposta neutra, nunca 201
    return res(400, { error: "bad_request" });
  }

  try {
    const saved = await deps.store.save(parsed.payload);
    log("submission_persisted", { id: saved.id, category: saved.category, created: saved.created });
    return res(201, { id: saved.id, category: saved.category, receivedAt: saved.receivedAt.toISOString() });
  } catch (e) {
    // Código de erro técnico, sem mensagem (pode conter dados do pedido) nem payload.
    const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: unknown }).code) : "unknown";
    log("persist_failure", { code });
    return res(503, { error: "unavailable" }, { "Retry-After": "30" });
  }
}
