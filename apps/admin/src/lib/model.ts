/**
 * Modelo de apresentação do painel (Fase 2: apenas interface).
 * Os estados abaixo são PROPOSTAS da documentação v0.9 e dependem de aprovação (P16 para orçamentos).
 * Não existe ligação a dados: nenhum registo é inventado.
 */
export type Category = "CONTACT_MESSAGE" | "QUOTE_REQUEST";
export type CategoryFilter = "ALL" | Category;

export const categoryFilters: ReadonlyArray<{ value: CategoryFilter; label: string; param: string }> = [
  { value: "ALL", label: "Todas", param: "" },
  { value: "CONTACT_MESSAGE", label: "Mensagens", param: "mensagens" },
  { value: "QUOTE_REQUEST", label: "Pedidos de orçamento", param: "orcamentos" },
];

export const categoryLabel: Record<Category, string> = {
  CONTACT_MESSAGE: "Mensagem de contacto",
  QUOTE_REQUEST: "Pedido de orçamento",
};

export const proposedStatuses: Record<CategoryFilter, readonly string[]> = {
  ALL: [],
  CONTACT_MESSAGE: ["Nova", "Em análise", "Respondida", "Arquivada", "Spam"],
  QUOTE_REQUEST: [
    "Recebido",
    "Em análise",
    "A aguardar informação do cliente",
    "Orçamento enviado",
    "Aprovado",
    "Recusado",
    "Concluído",
    "Cancelado",
  ],
};

export function categoryFromParam(param: string | undefined): CategoryFilter {
  return categoryFilters.find((c) => c.param !== "" && c.param === param)?.value ?? "ALL";
}
