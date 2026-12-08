/** Rótulos de apresentação dos códigos de serviço (iguais aos do formulário público). */
const INTEREST: Record<string, string> = { GRAFICA: "Gráfica", VINIL: "Aplicação de vinil", OTHER: "Outro assunto" };
const QUOTE: Record<string, string> = {
  LONA: "Lona", VINIL: "Vinil", VINIL_FOSCO: "Vinil fosco", VINIL_PERFURADO: "Vinil perfurado",
  APLICACAO_VINIL: "Aplicação de vinil (viaturas, vitrines, fachadas)", OTHER: "Outro",
};
export const interestLabel = (c: string | null) => (c ? INTEREST[c] ?? c : null);
export const quoteServiceLabel = (c: string | null) => (c ? QUOTE[c] ?? c : null);
export const formatDateTime = (d: Date) =>
  new Intl.DateTimeFormat("pt-PT", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Luanda" }).format(d);
