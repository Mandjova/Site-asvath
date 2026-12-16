import type { CSSProperties } from "react";

/**
 * Cena conceptual de uma fachada com montra (ilustração original, NÃO é um trabalho real da ASVATH).
 * Duas camadas com a mesma geometria: «line» (superfície original, só contornos neutros) e «color» (superfície transformada,
 * com as cores oficiais do Vinil via tokens, definidas em styles/vinil.css). Decorativa (aria-hidden).
 */
const G = {
  ground: "M10 460H630",
  wall: "M40 60H600V460H40Z",
  sign: "M70 88H570V158H70Z",
  win: "M70 190H390V400H70Z",
  mullion: "M230 190V400",
  rail: "M70 295H390",
  door: "M430 190H570V460H430Z",
  handle: "M460 330a8 8 0 1 0 0.01 0",
} as const;

const LINE_ORDER = [G.ground, G.wall, G.sign, G.win, G.mullion, G.rail, G.door, G.handle] as const;

/** Linhas de medida (linhas de aplicação): cotas sobre a tabuleta e a montra. */
const DIMS = [
  "M70 74H570", "M70 66V82", "M570 66V82",
  "M52 190V400", "M44 190H60", "M44 400H60",
  "M70 424H390", "M70 416V432", "M390 416V432",
] as const;

export function LineScene({ measures = false }: { measures?: boolean }) {
  return (
    <svg className="vs-scene vs-line" viewBox="0 0 640 500" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {LINE_ORDER.map((d, i) => (
          <path key={d} d={d} pathLength={1} className="ln" style={{ "--i": i } as CSSProperties} />
        ))}
        <g className="vs-dims" opacity={measures ? 1 : undefined}>
          {DIMS.map((d) => (
            <path key={d} d={d} strokeWidth="1.5" strokeDasharray="5 5" />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function ColorScene({ uid }: { uid: string }) {
  return (
    <svg className="vs-scene vs-color" viewBox="0 0 640 500" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`${uid}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="3" className="c-hole" />
        </pattern>
      </defs>
      <path d={G.wall} className="c-wall" />
      <path d={G.sign} className="c-sign" />
      <circle cx="118" cy="123" r="22" className="c-coral" />
      <path d="M160 108H330V118H160Z M160 128H270V138H160Z" className="c-ink" />
      <path d="M470 108H540V138H470Z" className="c-coral" />
      <path d={G.win} className="c-glass" />
      <path d="M70 265H390V315H70Z" className="c-frost" />
      <path d="M70 400L215 190H285L140 400Z" className="c-coral" />
      <path d="M175 400L320 190H340L195 400Z" className="c-sign" />
      <path d="M300 190H390V400H300Z" className="c-glass" />
      <path d="M300 190H390V400H300Z" fill={`url(#${uid}-dots)`} />
      <path d={G.door} className="c-coral" />
      <path d="M445 205H555V295H445Z" className="c-pane" />
      <circle cx="464" cy="334" r="8" className="c-sign" />
      <g fill="none" strokeWidth="2" strokeLinecap="round" className="c-edge">
        <path d={G.wall} />
        <path d={G.win} />
        <path d={G.mullion} />
        <path d={G.ground} />
      </g>
    </svg>
  );
}
