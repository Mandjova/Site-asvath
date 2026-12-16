/**
 * Hierarquia visual da cascata (ms de atraso base dentro de uma composição). Os valores são MENORES do que a duração dos
 * movimentos (0,5–1,25 s), por isso os elementos sobrepõem-se sempre: ninguém espera que o anterior termine.
 *   1 identificadores e estrutura → 2 título → 3 imagens e gráficos → 4 descrição → 5 botões → decoração a fechar.
 */
export type RevealTier = "label" | "title" | "media" | "text" | "cta" | "deco";

export const TIER_DELAY_MS: Record<RevealTier, number> = {
  label: 0,
  title: 70,
  media: 150,
  text: 240,
  cta: 360,
  deco: 440,
};

export const tierDelay = (tier: RevealTier | undefined): number => (tier ? TIER_DELAY_MS[tier] : 0);
