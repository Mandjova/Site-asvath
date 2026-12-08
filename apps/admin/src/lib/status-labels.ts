/**
 * Estados de submissão PROVISÓRIOS (decisão P16 por tomar). Códigos = valores aceites pelo CHECK da BD
 * (db/migrations/0003); rótulos = os propostos em `model.ts`. Não são estados comerciais definitivos.
 */
import type { Category } from "./model";

export const STATUS_BY_CATEGORY: Record<Category, ReadonlyArray<{ code: string; label: string }>> = {
  CONTACT_MESSAGE: [
    { code: "NEW", label: "Nova" },
    { code: "IN_REVIEW", label: "Em análise" },
    { code: "ANSWERED", label: "Respondida" },
    { code: "ARCHIVED", label: "Arquivada" },
    { code: "SPAM", label: "Spam" },
  ],
  QUOTE_REQUEST: [
    { code: "RECEIVED", label: "Recebido" },
    { code: "IN_REVIEW", label: "Em análise" },
    { code: "AWAITING_CLIENT", label: "A aguardar informação do cliente" },
    { code: "QUOTE_SENT", label: "Orçamento enviado" },
    { code: "APPROVED", label: "Aprovado" },
    { code: "REJECTED", label: "Recusado" },
    { code: "COMPLETED", label: "Concluído" },
    { code: "CANCELLED", label: "Cancelado" },
  ],
};

export function statusLabel(category: Category, code: string): string {
  return STATUS_BY_CATEGORY[category].find((s) => s.code === code)?.label ?? code;
}

export function isValidStatus(category: Category, code: string): boolean {
  return STATUS_BY_CATEGORY[category].some((s) => s.code === code);
}

/**
 * Transições PROVISÓRIAS: como a matriz não foi aprovada (P16), qualquer estado válido da MESMA categoria
 * é permitido (excepto o actual). Quando o proprietário aprovar a matriz, substitui-se esta função.
 */
export function isTransitionAllowed(category: Category, from: string, to: string): boolean {
  return from !== to && isValidStatus(category, from) && isValidStatus(category, to);
}
