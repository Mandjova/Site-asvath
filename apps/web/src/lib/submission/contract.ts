/**
 * Contrato do formulário integrado (D15) — Fase 2: apenas frontend + contrato de integração.
 * Nada aqui persiste dados. A persistência, a validação no servidor e as notificações são Fase 3.
 *
 * Estado das regras de obrigatoriedade: PROVISÓRIO. A v0.9 não define campos obrigatórios nem limites
 * finais; as regras abaixo estão centralizadas em FIELD_RULES/LIMITS para serem ajustadas numa só
 * alteração quando o responsável decidir. O servidor DEVE repetir toda a validação (a do browser é apoio).
 *
 * Sem dependências de runtime e sem imports, para poder ser executado nos testes com Node.
 */

export type SubmissionCategory = "CONTACT_MESSAGE" | "QUOTE_REQUEST";

export const CATEGORIES: readonly SubmissionCategory[] = ["CONTACT_MESSAGE", "QUOTE_REQUEST"];

/** Serviço pretendido (mensagem). */
export const SERVICE_INTEREST_OPTIONS = [
  { value: "GRAFICA", label: "Gráfica" },
  { value: "VINIL", label: "Aplicação de vinil" },
  { value: "OTHER", label: "Outro assunto" },
] as const;

/** Tipo de serviço (orçamento). Materiais do catálogo aprovado + aplicação de vinil. */
export const QUOTE_SERVICE_OPTIONS = [
  { value: "LONA", label: "Lona" },
  { value: "VINIL", label: "Vinil" },
  { value: "VINIL_FOSCO", label: "Vinil fosco" },
  { value: "VINIL_PERFURADO", label: "Vinil perfurado" },
  { value: "APLICACAO_VINIL", label: "Aplicação de vinil (viaturas, vitrines, fachadas)" },
  { value: "OTHER", label: "Outro (descreva na mensagem)" },
] as const;

export const LIMITS = {
  name: 120,
  email: 254,
  phone: 30,
  message: 2000,
  measures: 120,
  deadline: 80,
  quantityMax: 100000,
} as const;

/** PROVISÓRIO — pendente de decisão do responsável. */
export const FIELD_RULES = {
  CONTACT_MESSAGE: { name: true, contactChannel: true, message: true, quoteServiceType: false },
  QUOTE_REQUEST: { name: true, contactChannel: true, message: false, quoteServiceType: true },
} as const;

export interface FormValues {
  name: string;
  phone: string;
  email: string;
  serviceInterest: string;
  message: string;
  quoteServiceType: string;
  measures: string;
  quantity: string;
  deadline: string;
  /** Honeypot: campo oculto; um humano nunca o preenche. Não substitui as medidas anti-spam (P17). */
  website: string;
}

export const EMPTY_VALUES: FormValues = {
  name: "",
  phone: "",
  email: "",
  serviceInterest: "",
  message: "",
  quoteServiceType: "",
  measures: "",
  quantity: "",
  deadline: "",
  website: "",
};

export type FieldName = Exclude<keyof FormValues, "website"> | "contactChannel";
export type FieldErrors = Partial<Record<FieldName, string>>;

/** Corpo do pedido que o backend (Fase 3) receberá. */
export interface SubmissionPayload {
  /** Gerado no cliente e reutilizado em novas tentativas: permite idempotência no servidor. */
  clientSubmissionId: string;
  category: SubmissionCategory;
  name: string;
  phone?: string;
  email?: string;
  /** Apenas CONTACT_MESSAGE. */
  serviceInterest?: string;
  message?: string;
  /** Apenas QUOTE_REQUEST. */
  quote?: {
    serviceType: string;
    measures?: string;
    quantity?: number;
    deadline?: string;
  };
  /** Honeypot (deve vir vazio). */
  website: string;
}

export type ValidationResult =
  | { ok: true; payload: SubmissionPayload }
  | { ok: false; errors: FieldErrors; blocked?: boolean };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_RE = /^[+()\d\s.-]+$/;

function digits(s: string): number {
  return s.replace(/\D/g, "").length;
}

export function validateSubmission(
  category: SubmissionCategory,
  raw: FormValues,
  clientSubmissionId: string,
): ValidationResult {
  const rules = FIELD_RULES[category];
  const v: FormValues = {
    name: raw.name.trim(),
    phone: raw.phone.trim(),
    email: raw.email.trim(),
    serviceInterest: raw.serviceInterest.trim(),
    message: raw.message.trim(),
    quoteServiceType: raw.quoteServiceType.trim(),
    measures: raw.measures.trim(),
    quantity: raw.quantity.trim(),
    deadline: raw.deadline.trim(),
    website: raw.website.trim(),
  };
  const errors: FieldErrors = {};

  if (v.website !== "") return { ok: false, errors: {}, blocked: true };

  if (rules.name && v.name === "") errors.name = "Indique o seu nome.";
  else if (v.name.length > LIMITS.name) errors.name = `O nome não pode ter mais de ${LIMITS.name} caracteres.`;

  if (v.phone !== "") {
    const n = digits(v.phone);
    if (!PHONE_CHARS_RE.test(v.phone) || n < 7 || n > 15 || v.phone.length > LIMITS.phone) {
      errors.phone = "Indique um telefone válido, por exemplo +244 900 000 000.";
    }
  }
  if (v.email !== "") {
    if (!EMAIL_RE.test(v.email) || v.email.length > LIMITS.email) {
      errors.email = "Indique um email válido, por exemplo nome@exemplo.com.";
    }
  }
  if (rules.contactChannel && v.phone === "" && v.email === "") {
    errors.contactChannel = "Indique um telefone ou um email para podermos responder.";
  }

  if (rules.message && v.message === "") errors.message = "Escreva a sua mensagem.";
  if (v.message.length > LIMITS.message) {
    errors.message = `A mensagem não pode ter mais de ${LIMITS.message} caracteres.`;
  }

  if (category === "CONTACT_MESSAGE") {
    if (v.serviceInterest !== "" && !SERVICE_INTEREST_OPTIONS.some((o) => o.value === v.serviceInterest)) {
      errors.serviceInterest = "Escolha uma das opções.";
    }
  } else {
    if (rules.quoteServiceType && v.quoteServiceType === "") {
      errors.quoteServiceType = "Escolha o tipo de serviço.";
    } else if (v.quoteServiceType !== "" && !QUOTE_SERVICE_OPTIONS.some((o) => o.value === v.quoteServiceType)) {
      errors.quoteServiceType = "Escolha uma das opções.";
    }
    if (v.measures.length > LIMITS.measures) {
      errors.measures = `As medidas não podem ter mais de ${LIMITS.measures} caracteres.`;
    }
    if (v.deadline.length > LIMITS.deadline) {
      errors.deadline = `O prazo não pode ter mais de ${LIMITS.deadline} caracteres.`;
    }
    if (v.quantity !== "") {
      const q = Number(v.quantity);
      if (!/^\d+$/.test(v.quantity) || !Number.isSafeInteger(q) || q < 1 || q > LIMITS.quantityMax) {
        errors.quantity = `Indique um número inteiro entre 1 e ${LIMITS.quantityMax}.`;
      }
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const payload: SubmissionPayload = {
    clientSubmissionId,
    category,
    name: v.name,
    website: "",
  };
  if (v.phone !== "") payload.phone = v.phone;
  if (v.email !== "") payload.email = v.email;
  if (v.message !== "") payload.message = v.message;
  if (category === "CONTACT_MESSAGE") {
    if (v.serviceInterest !== "") payload.serviceInterest = v.serviceInterest;
  } else {
    payload.quote = { serviceType: v.quoteServiceType };
    if (v.measures !== "") payload.quote.measures = v.measures;
    if (v.quantity !== "") payload.quote.quantity = Number(v.quantity);
    if (v.deadline !== "") payload.quote.deadline = v.deadline;
  }
  return { ok: true, payload };
}

/* ------------------------------------------------------------------------------------------------
 * Contrato de resposta do backend (a implementar na Fase 3)
 *
 *  POST {endpoint}  (JSON: SubmissionPayload)
 *   201 { id, category, receivedAt }  → SÓ depois de a gravação na base de dados ser confirmada.
 *   422 { errors: { [campo]: mensagem } }  → validação do servidor falhou; nada foi gravado.
 *   429 (opcional Retry-After em segundos)  → limite de submissões; nada foi gravado.
 *   qualquer outra resposta (incl. 200/202/5xx) → NÃO é confirmação; a interface não mostra sucesso.
 * Falha de email nunca altera estas respostas: o email é notificação, não persistência.
 * ---------------------------------------------------------------------------------------------- */

export type SubmissionResult =
  | { kind: "persisted"; id: string; category: SubmissionCategory; receivedAt: string }
  | { kind: "invalid"; errors: FieldErrors }
  | { kind: "rate_limited"; retryAfterSeconds?: number }
  | { kind: "not_persisted" };

const FIELD_NAMES: readonly string[] = [
  "name", "phone", "email", "serviceInterest", "message", "quoteServiceType",
  "measures", "quantity", "deadline", "contactChannel",
];

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

export function parseSubmissionResponse(
  status: number,
  body: unknown,
  retryAfterHeader?: string | null,
): SubmissionResult {
  if (status === 201 && isRecord(body)) {
    const { id, category, receivedAt } = body;
    if (
      typeof id === "string" && id.length > 0 &&
      typeof category === "string" && (CATEGORIES as readonly string[]).includes(category) &&
      typeof receivedAt === "string" && receivedAt.length > 0
    ) {
      return { kind: "persisted", id, category: category as SubmissionCategory, receivedAt };
    }
    return { kind: "not_persisted" };
  }
  if (status === 422 && isRecord(body) && isRecord(body.errors)) {
    const errors: FieldErrors = {};
    for (const [k, val] of Object.entries(body.errors)) {
      if (FIELD_NAMES.includes(k) && typeof val === "string") errors[k as FieldName] = val;
    }
    if (Object.keys(errors).length > 0) return { kind: "invalid", errors };
    return { kind: "not_persisted" };
  }
  if (status === 429) {
    const n = retryAfterHeader ? Number(retryAfterHeader) : NaN;
    return Number.isFinite(n) && n > 0 ? { kind: "rate_limited", retryAfterSeconds: n } : { kind: "rate_limited" };
  }
  return { kind: "not_persisted" };
}
