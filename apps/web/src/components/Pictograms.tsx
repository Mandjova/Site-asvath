import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (p: P) => ({
  viewBox: "0 0 64 64",
  width: 64,
  height: 64,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
  ...p,
});

/** Lona: painel com ilhós. */
export const LonaPictogram = (p: P) => (
  <svg {...base(p)}>
    <rect x="6" y="14" width="52" height="36" rx="2" />
    <circle cx="11" cy="19" r="1.8" />
    <circle cx="53" cy="19" r="1.8" />
    <circle cx="11" cy="45" r="1.8" />
    <circle cx="53" cy="45" r="1.8" />
    <path d="M20 40l8-10 6 7 5-5 5 8" />
  </svg>
);

const Roll = () => (
  <>
    <path d="M18 18h28M18 46h28" />
    <ellipse cx="18" cy="32" rx="8" ry="14" />
    <ellipse cx="46" cy="32" rx="8" ry="14" />
    <ellipse cx="46" cy="32" rx="3" ry="6" />
  </>
);

/** Vinil: rolo. */
export const VinilPictogram = (p: P) => (
  <svg {...base(p)}>
    <Roll />
  </svg>
);

/** Vinil fosco: rolo com textura pontilhada. */
export const VinilFoscoPictogram = (p: P) => (
  <svg {...base(p)}>
    <Roll />
    <path d="M22 26h20M22 32h20M22 38h20" strokeDasharray="0.5 4" />
  </svg>
);

/** Vinil perfurado: painel com malha de furos. */
export const VinilPerfuradoPictogram = (p: P) => (
  <svg {...base(p)}>
    <rect x="10" y="12" width="44" height="40" rx="2" />
    {[20, 32, 44].map((y) =>
      [18, 28, 38, 46].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" fill="currentColor" stroke="none" />),
    )}
  </svg>
);

/** Viatura. */
export const ViaturaPictogram = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 42v-9l8-3 8-11h20l9 11 8 2v10h-5" />
    <path d="M7 42h5M24 42h16M27 19v11M43 19v11M12 30h40" />
    <circle cx="18" cy="43" r="6" />
    <circle cx="48" cy="43" r="6" />
  </svg>
);

/** Vitrine com toldo. */
export const VitrinePictogram = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 24l4-12h44l4 12" />
    <path d="M6 24q5 7 10 0t10 0 10 0 10 0 10 0" />
    <path d="M10 31v21h44V31" />
    <rect x="16" y="36" width="16" height="16" />
    <rect x="38" y="36" width="10" height="16" />
  </svg>
);

/** Fachada. */
export const FachadaPictogram = (p: P) => (
  <svg {...base(p)}>
    <rect x="12" y="8" width="40" height="46" />
    <path d="M12 20h40M32 20v34" />
    {[28, 38, 48].map((y) =>
      [18, 38].map((x) => <rect key={`${x}-${y}`} x={x} y={y - 4} width="8" height="6" />),
    )}
  </svg>
);
