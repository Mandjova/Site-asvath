/**
 * Fase 3 — validação NO SERVIDOR do corpo de POST /api/submissions.
 * Reutiliza as regras do contrato (validateSubmission) para não haver duas fontes de verdade, mas trata o
 * corpo como entrada NÃO FIÁVEL: tipos, chaves desconhecidas, normalização Unicode, caracteres de controlo.
 * Sem imports de runtime além do contrato (corre em `node --test`).
 */
import { EMPTY_VALUES, validateSubmission } from "../../submission/contract.ts";
import type { FieldErrors, FormValues, SubmissionCategory, SubmissionPayload } from "../../submission/contract.ts";

export const CLIENT_ID_RE = /^[A-Za-z0-9._-]{8,80}$/;

const KNOWN = new Set(["clientSubmissionId", "category", "name", "phone", "email", "serviceInterest", "message", "quote", "website"]);
const QUOTE_KNOWN = new Set(["serviceType", "measures", "quantity", "deadline"]);

export type ParseResult =
  | { ok: true; payload: SubmissionPayload }
  | { ok: false; kind: "malformed" }
  | { ok: false; kind: "honeypot" }
  | { ok: false; kind: "invalid"; errors: FieldErrors };

// NUL e controlos C0/C1, DEL, e caracteres bidi de sobreposição (enganam a leitura no painel).
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export function cleanText(input: string, multiline: boolean): string {
  let s = input.normalize("NFC").replace(CONTROL_RE, "");
  s = multiline ? s.replace(/\r\n?/g, "\n") : s.replace(/[\r\n\t]+/g, " ");
  return s.trim();
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

export function parseSubmissionBody(body: unknown): ParseResult {
  if (!isRecord(body)) return { ok: false, kind: "malformed" };
  for (const k of Object.keys(body)) if (!KNOWN.has(k)) return { ok: false, kind: "malformed" };

  const category = body.category;
  if (category !== "CONTACT_MESSAGE" && category !== "QUOTE_REQUEST") return { ok: false, kind: "malformed" };
  const cat: SubmissionCategory = category;

  const clientId = body.clientSubmissionId;
  if (typeof clientId !== "string" || !CLIENT_ID_RE.test(clientId)) return { ok: false, kind: "malformed" };

  // Honeypot: qualquer valor não vazio (ou tipo estranho) é tratado como automação.
  const website = body.website;
  if (website !== undefined && website !== "") return { ok: false, kind: "honeypot" };

  const typeErrors: FieldErrors = {};
  const str = (v: unknown, field: keyof FormValues, multiline = false): string => {
    if (v === undefined || v === null) return "";
    if (typeof v !== "string") {
      typeErrors[field as keyof FieldErrors] = "Valor inválido.";
      return "";
    }
    return cleanText(v, multiline);
  };

  const quote = body.quote;
  if (quote !== undefined && !isRecord(quote)) return { ok: false, kind: "malformed" };
  if (isRecord(quote)) for (const k of Object.keys(quote)) if (!QUOTE_KNOWN.has(k)) return { ok: false, kind: "malformed" };
  const q = isRecord(quote) ? quote : {};

  let quantity = "";
  if (q.quantity !== undefined && q.quantity !== null) {
    if (typeof q.quantity !== "number" || !Number.isSafeInteger(q.quantity)) typeErrors.quantity = "Indique um número inteiro.";
    else quantity = String(q.quantity);
  }

  const values: FormValues = {
    ...EMPTY_VALUES,
    name: str(body.name, "name"),
    phone: str(body.phone, "phone"),
    email: str(body.email, "email"),
    serviceInterest: str(body.serviceInterest, "serviceInterest"),
    message: str(body.message, "message", true),
    quoteServiceType: str(q.serviceType, "quoteServiceType"),
    measures: str(q.measures, "measures"),
    quantity,
    deadline: str(q.deadline, "deadline"),
  };

  const result = validateSubmission(cat, values, clientId);
  if (!result.ok) {
    if (result.blocked) return { ok: false, kind: "honeypot" };
    return { ok: false, kind: "invalid", errors: { ...result.errors, ...typeErrors } };
  }
  if (Object.keys(typeErrors).length > 0) return { ok: false, kind: "invalid", errors: typeErrors };
  return { ok: true, payload: result.payload };
}
