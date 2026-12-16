import type { ParticleVariant } from "./config";

/** Exaustividade explícita: se for acrescentada uma variante sem desenho, o TypeScript falha aqui e, em runtime, lança. */
function assertNever(x: never): never {
  throw new Error(`artworkSvg: variante sem composição: ${String(x)}`);
}

/**
 * Composições gráficas por área (SVG 400×400, fundo transparente, só cores das paletas oficiais).
 * Fonte ÚNICA: servem de imagem estática (fallback / movimento reduzido) e de origem das partículas (amostragem de píxeis).
 * Nada aqui representa produtos, trabalhos ou equipamentos reais: são composições abstratas de cada identidade.
 */
/** pal = paleta de 4 cores da área (paletteFor). */
export function artworkSvg(v: ParticleVariant, pal: string[]): string {
  const [a, b, c] = pal as [string, string, string, string];
  const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="none">${inner}</svg>`;
  switch (v) {
    case "corporate": // arcos concêntricos e feixe: arquitetura de possibilidades
      return wrap(`<path d="M60 340V200a140 140 0 0 1 280 0v140" stroke="${a}" stroke-width="14"/><path d="M110 340V205a90 90 0 0 1 180 0v135" stroke="${b}" stroke-width="10"/><path d="M158 340V210a42 42 0 0 1 84 0v130" stroke="${c}" stroke-width="8"/><rect x="194" y="40" width="12" height="300" fill="${a}"/><rect x="40" y="340" width="320" height="10" fill="${b}"/>`);
    case "grafica": // impressão: três tintas desalinhadas, marcas de registo, meio-tom
      return wrap(`<circle cx="165" cy="175" r="105" fill="${a}"/><circle cx="235" cy="200" r="92" fill="${b}"/><circle cx="195" cy="245" r="70" fill="${c}"/>`
        + `<g stroke="${c}" stroke-width="5"><path d="M30 60v-30h30M370 60v-30h-30M30 340v30h30M370 340v30h-30"/></g>`
        + `<circle cx="338" cy="84" r="20" stroke="${c}" stroke-width="5"/><path d="M338 56v56M310 84h56" stroke="${c}" stroke-width="5"/>`
        + [0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${62 + k * 24}" cy="332" r="${3 + k * 1.6}" fill="${c}"/>`).join("")
        + `<rect x="270" y="318" width="26" height="26" fill="${a}"/><rect x="300" y="318" width="26" height="26" fill="${b}"/><rect x="330" y="318" width="26" height="26" fill="${c}"/>`);
    case "vinil": // película: folha com canto a descolar, contorno de corte e rodo
      return wrap(`<rect x="70" y="60" width="250" height="260" rx="14" fill="${c}"/><path d="M320 200v120h-120z" fill="${a}"/><path d="M320 200l-120 120" stroke="${b}" stroke-width="6"/>`
        + `<circle cx="168" cy="170" r="64" fill="${b}"/><path d="M110 250h110" stroke="${a}" stroke-width="16" stroke-linecap="round"/>`
        + `<path d="M50 40h300" stroke="${a}" stroke-width="6" stroke-dasharray="18 12"/><rect x="40" y="338" width="230" height="22" rx="6" fill="${a}"/><rect x="40" y="338" width="64" height="22" rx="6" fill="${b}"/>`);
    case "farmacia": // órbitas suaves, cruz discreta e folha (área em planeamento)
      return wrap(`<ellipse cx="200" cy="200" rx="165" ry="78" transform="rotate(-28 200 200)" stroke="${b}" stroke-width="7"/><ellipse cx="200" cy="200" rx="165" ry="78" transform="rotate(28 200 200)" stroke="${a}" stroke-width="7"/>`
        + `<path d="M176 96h48v80h80v48h-80v80h-48v-80H96v-48h80z" fill="${c}"/><path d="M200 330c-60-20-80-70-60-120 50 8 90 40 60 120z" fill="${a}"/><circle cx="318" cy="92" r="16" fill="${a}"/>`);
    case "serralharia": // perfil metálico, parafusos, diagonal técnica e faíscas de soldadura
      return wrap(`<rect x="70" y="70" width="260" height="34" fill="${b}"/><rect x="183" y="104" width="34" height="192" fill="${b}"/><rect x="70" y="296" width="260" height="34" fill="${b}"/>`
        + `<path d="M70 330L330 70" stroke="${a}" stroke-width="12"/><path d="M50 50h300v300H50z" stroke="${c}" stroke-width="5" stroke-dasharray="22 10"/>`
        + [[100, 87], [300, 87], [100, 313], [300, 313]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${a}"/>`).join("")
        + `<g stroke="${a}" stroke-width="5" stroke-linecap="round"><path d="M296 150l34-24M300 175l44-4M288 124l16-34"/></g>`);
    case "restaurante": // prato, sol de raios e vapor
      return wrap(`<circle cx="200" cy="236" r="132" stroke="${b}" stroke-width="12"/><circle cx="200" cy="236" r="88" fill="${a}"/>`
        + Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * Math.PI * 2, r1 = 98, r2 = i % 2 ? 118 : 124; return `<path d="M${(200 + Math.cos(t) * r1).toFixed(1)} ${(236 + Math.sin(t) * r1).toFixed(1)}L${(200 + Math.cos(t) * r2).toFixed(1)} ${(236 + Math.sin(t) * r2).toFixed(1)}" stroke="${b}" stroke-width="7" stroke-linecap="round"/>`; }).join("")
        + `<path d="M150 74c-18 20 18 34 0 54M200 62c-18 20 18 34 0 54M250 74c-18 20 18 34 0 54" stroke="${b}" stroke-width="9" stroke-linecap="round"/>`);
    case "higienizacao": // gota, ondas e bolhas
      return wrap(`<path d="M200 36C150 110 110 160 110 214a90 90 0 0 0 180 0c0-54-40-104-90-178z" fill="${c}"/><path d="M0 300c50-36 100 36 200 0s150-36 200 0v100H0z" fill="${a}"/><path d="M0 344c60-30 110 30 200 0s140-30 200 0v56H0z" fill="${b}"/>`
        + `<circle cx="318" cy="150" r="20" fill="${b}"/><circle cx="86" cy="130" r="12" fill="${a}"/><circle cx="340" cy="230" r="9" fill="${c}"/><path d="M160 200a40 40 0 0 0 28 40" stroke="${a}" stroke-width="8" stroke-linecap="round"/>`);
    default:
      return assertNever(v);
  }
}
