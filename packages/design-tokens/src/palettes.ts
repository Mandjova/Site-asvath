/**
 * Paletas OFICIAIS da ASVATH (docs v0.9, COLOR_SYSTEM).
 * Os códigos HEX NÃO podem ser alterados sem autorização explícita do responsável.
 * D3-R1 (03/12/2026): Farmácia, Serralharia, Rolote e Higienização têm página própria; o conteúdo comercial dessas
 * áreas continua por validar (ver docs/DECISIONS.md).
 */
export const palettes = {
  asvath: {
    carvao: "#101010",
    champagne: "#C6A15B",
    brancoQuente: "#F4F0E7",
    cinzaMineral: "#77746D",
  },
  grafica: {
    tinta: "#171717",
    coral: "#F04B35",
    amareloImpressao: "#F2C94D",
    papelNatural: "#F5F1E8",
  },
  farmacia: {
    verdeProfundo: "#123B35",
    verdeAgua: "#78B9A5",
    verdeNevoa: "#E9F2ED",
    branco: "#FFFFFF",
  },
  serralharia: {
    grafiteAco: "#20252B",
    laranjaCobre: "#D77931",
    metalEscovado: "#9CA5AC",
    cinzaClaro: "#E8E7E2",
  },
  rolote: {
    vermelhoTomate: "#6D1E21",
    ambar: "#F0A62B",
    creme: "#F5E6C7",
    castanhoEscuro: "#25201C",
  },
  /** Higienização Profissional: proposta cromática aceite pelo cliente (Fase 2, evolução cinematográfica). */
  higienizacao: {
    azulOceanico: "#123B4A",
    turquesaMineral: "#39AAA8",
    verdeNevoa: "#DDF1EE",
    brancoPuro: "#FFFFFF",
  },
} as const;

export type PaletteName = keyof typeof palettes;

/** Identidades com conteúdo comercial aprovado (D2/D3-R1): apenas Gráfica; ASVATH é a marca corporativa. */
export const v1Palettes = ["asvath", "grafica"] as const satisfies readonly PaletteName[];
