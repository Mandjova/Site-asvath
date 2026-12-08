/**
 * Composição arquitetónica do Hero (decorativa). Camadas com profundidade diferente (--d) que
 * respondem ao parallax do rato em desktop (ver HeroStage). Sem fotografia: nenhuma imagem do
 * cliente está autorizada (P6).
 */
import type { CSSProperties } from "react";

const depth = (d: number): CSSProperties => ({ ["--d" as string]: d }) as CSSProperties;

export function ArchitectureArt() {
  return (
    <svg
      className="arch-art"
      viewBox="0 0 600 720"
      role="presentation"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <g className="layer" style={depth(4)} stroke="var(--fg)" strokeOpacity="0.14" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
          <line key={`v${x}`} x1={x} y1="30" x2={x} y2="640" />
        ))}
        {[90, 160, 230, 300, 370, 440, 510, 580].map((y) => (
          <line key={`h${y}`} x1="30" y1={y} x2="570" y2={y} />
        ))}
      </g>

      <g className="layer" style={depth(10)} fill="none" strokeWidth="1.5">
        <path d="M100 620V290a200 200 0 0 1 400 0v330" stroke="var(--fg)" strokeOpacity="0.5" />
        <path d="M150 620V300a150 150 0 0 1 300 0v320" stroke="var(--accent)" />
      </g>

      <g className="layer" style={depth(18)}>
        <path d="M205 620V310a95 95 0 0 1 190 0v310Z" fill="var(--accent)" />
        <path d="M205 620V310a95 95 0 0 1 190 0v310" fill="none" stroke="var(--bg)" strokeWidth="1" strokeOpacity="0.5" />
        <path d="M300 215v405" stroke="var(--bg)" strokeWidth="1.5" strokeOpacity="0.45" />
      </g>

      <g className="layer" style={depth(8)} stroke="var(--fg)" strokeWidth="1.5">
        <path d="M40 620h520" />
        <path d="M100 650v22M500 650v22M100 661h400" strokeOpacity="0.7" />
        <path d="M40 680h520" strokeOpacity="0.25" />
      </g>

      <g className="layer" style={depth(6)} fill="var(--fg)" fontFamily="var(--font-mono), monospace" fontSize="11" letterSpacing="3">
        <text x="100" y="700" opacity="0.8">ASVATH · ARCHITECTURE OF POSSIBILITIES</text>
        <text x="500" y="52" textAnchor="end" opacity="0.6">01</text>
      </g>
    </svg>
  );
}
