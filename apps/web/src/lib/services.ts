/**
 * Catálogo aprovado (D2: preços públicos; só a Gráfica tem tabela de preços; D3-R1: as outras áreas não têm preços aprovados).
 * Valores transcritos do catálogo fornecido, em kwanzas por m².
 * PENDENTE antes do lançamento: confirmar valores atuais, IVA e variações por quantidade/medidas.
 * Nunca incluir dados bancários.
 */
export type MaterialId = "lona" | "vinil" | "vinil-fosco" | "vinil-perfurado";

export interface Material {
  id: MaterialId;
  name: string;
  unit: "m²";
  priceKz: number;
}

export const materials: readonly Material[] = [
  { id: "lona", name: "Lona", unit: "m²", priceKz: 5000 },
  { id: "vinil", name: "Vinil", unit: "m²", priceKz: 5500 },
  { id: "vinil-fosco", name: "Vinil fosco", unit: "m²", priceKz: 10000 },
  { id: "vinil-perfurado", name: "Vinil perfurado", unit: "m²", priceKz: 16950 },
];

/** Formato do catálogo: 5.000,00 Kz (determinístico, sem Intl, para evitar diferenças servidor/cliente). */
export function formatKz(value: number): string {
  const cents = Math.round(value * 100);
  const int = Math.floor(cents / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const dec = (cents % 100).toString().padStart(2, "0");
  return `${int},${dec} Kz`;
}
