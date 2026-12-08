/**
 * Linha temporal da abertura cinematográfica (fonte única, em milissegundos).
 * Duração total: EXATAMENTE 5000 ms. styles/intro.css repete 5000ms na animação de vida do contentor
 * (introTimeline.test.ts garante que os dois valores coincidem).
 * Os ids são neutros de propósito: as cenas são universos visuais; a abertura não nomeia serviços nem faz promessas (D3-R1).
 */
export const INTRO_DURATION_MS = 5000;

export interface IntroScene {
  id: "impact" | "print" | "care" | "metal" | "clean" | "warm" | "final";
  start: number;
  end: number;
}

export const INTRO_SCENES: readonly IntroScene[] = [
  { id: "impact", start: 0, end: 600 },
  { id: "print", start: 600, end: 1500 },
  { id: "care", start: 1500, end: 2300 },
  { id: "metal", start: 2300, end: 3000 },
  { id: "clean", start: 3000, end: 3700 },
  { id: "warm", start: 3700, end: 4300 },
  { id: "final", start: 4300, end: 5000 },
];

export const INTRO_SESSION_KEY = "asv-intro";
