/**
 * Portefólio autorizado. Está VAZIO de propósito: nenhuma imagem do cliente pode ser publicada sem
 * confirmação de direitos e autorização (P6) — várias têm pessoas identificáveis ou marcas de terceiros.
 * Para publicar um trabalho: guardar a imagem em public/portfolio/, acrescentar o item abaixo e
 * registar a autorização em docs/ASSETS_AND_RIGHTS.md.
 */
export interface PortfolioItem {
  id: string;
  title: string;
  area: "grafica" | "vinil" | "farmacia" | "serralharia" | "restaurante" | "higienizacao";
  image: { src: string; alt: string; width: number; height: number };
  caption?: string;
}

export const portfolioItems: readonly PortfolioItem[] = [];
