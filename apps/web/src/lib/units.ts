/**
 * Áreas com página própria aprovada em D3-R1 (03/12/2026): Farmácia, Serralharia, Restaurante, Higienização Profissional.
 * Conteúdo: APENAS informação factual disponível. Serviços, catálogo, valores, credenciais, depoimentos e fotografias
 * não estão aprovados e NÃO existem aqui: as páginas mostram estruturas «por publicar» (verify:site impede preços e promessas).
 */
export type UnitId = "farmacia" | "serralharia" | "restaurante" | "higienizacao";

export interface Unit {
  id: UnitId;
  href: string;
  name: string;
  /** Frase de identidade visual (sensações aprovadas), nunca promessa comercial. */
  identity: string;
  dark: "farmacia-dark" | "serralharia-dark" | "restaurante-dark" | "higienizacao-dark";
  light: "farmacia-light" | "serralharia-light" | "restaurante-light" | "higienizacao-light";
  description: string;
}

export const units: readonly Unit[] = [
  {
    id: "farmacia", href: "/farmacia", name: "Farmácia",
    identity: "Uma identidade visual de cuidado, precisão e confiança.",
    dark: "farmacia-dark", light: "farmacia-light",
    description: "Área Farmácia da ASVATH, no Namibe. A informação detalhada está em preparação.",
  },
  {
    id: "serralharia", href: "/serralharia", name: "Serralharia",
    identity: "Uma identidade visual de robustez, engenharia e precisão.",
    dark: "serralharia-dark", light: "serralharia-light",
    description: "Área Serralharia da ASVATH, no Namibe. A informação detalhada está em preparação.",
  },
  {
    id: "restaurante", href: "/restaurante", name: "Restaurante",
    identity: "Uma identidade visual de energia, expressividade e dinamismo.",
    dark: "restaurante-dark", light: "restaurante-light",
    description: "Área Restaurante da ASVATH, no Namibe. A informação detalhada está em preparação.",
  },
  {
    id: "higienizacao", href: "/higienizacao", name: "Higienização Profissional",
    identity: "Uma identidade visual de frescura, precisão e confiança.",
    dark: "higienizacao-dark", light: "higienizacao-light",
    description: "Área Higienização Profissional da ASVATH, no Namibe. A informação detalhada está em preparação.",
  },
];

/** Blocos de conteúdo que aguardam validação do cliente (mostrados como estrutura por publicar). */
export const pendingBlocks = [
  { id: "servicos", title: "Serviços", note: "Lista de serviços a publicar após validação." },
  { id: "catalogo", title: "Catálogo e preços", note: "Só será publicado com valores confirmados." },
  { id: "trabalhos", title: "Trabalhos", note: "Galeria a publicar após autorização de imagens." },
] as const;
