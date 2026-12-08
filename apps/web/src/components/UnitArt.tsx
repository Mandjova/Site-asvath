/**
 * Composições originais (SVG) dos universos aprovados em D3-R1. Decorativas (aria-hidden), sem fotografia.
 * Cores via tokens --farm-*, --serr-*, --rol-*, --hig-* (permitidas só aqui, em units.css e em intro.css).
 */
const svgProps = { role: "presentation", "aria-hidden": true, focusable: false, preserveAspectRatio: "xMidYMid meet" } as const;

export function FarmaciaArt() {
  return (
    <svg className="art art-farmacia" viewBox="0 0 600 600" {...svgProps}>
      <g fill="none" stroke="var(--farm-verde-agua)" strokeWidth="1.2">
        <circle cx="300" cy="300" r="270" strokeOpacity="0.5" />
        <circle cx="300" cy="300" r="215" stroke="var(--farm-verde-nevoa)" strokeOpacity="0.35" />
        <circle cx="300" cy="300" r="150" strokeOpacity="0.7" />
      </g>
      <path className="float" d="M300 140C395 128 462 205 450 300C438 395 365 462 280 450C195 438 140 365 150 280C160 195 215 150 300 140Z" fill="var(--farm-verde-agua)" />
      <path className="float float-2" d="M300 215C355 210 395 250 388 305C381 360 338 392 288 385C238 378 208 338 214 288C220 242 252 220 300 215Z" fill="var(--farm-verde-nevoa)" />
      <rect className="float" x="60" y="110" width="150" height="46" rx="23" transform="rotate(-24 135 133)" fill="var(--farm-verde-nevoa)" />
      <rect className="float float-2" x="395" y="430" width="120" height="40" rx="20" transform="rotate(28 455 450)" fill="var(--farm-branco)" />
      <rect className="float float-3" x="80" y="440" width="86" height="34" rx="17" transform="rotate(10 123 457)" fill="var(--farm-verde-agua)" />
      <g fill="var(--farm-verde-nevoa)">
        {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}-${c}`} cx={470 + c * 20} cy={90 + r * 20} r="2" opacity="0.7" />))}
      </g>
    </svg>
  );
}

/** Vértices da placa (parafusos hexagonais). Tuplas tipadas: com noUncheckedIndexedAccess `number[]` daria `number | undefined`. */
const BOLTS: ReadonlyArray<readonly [number, number]> = [[80, 120], [420, 60], [540, 200], [500, 470], [160, 520], [70, 360]];

export function SerralhariaArt() {
  return (
    <svg className="art art-serralharia" viewBox="0 0 600 600" {...svgProps}>
      <g stroke="var(--serr-metal)" strokeOpacity="0.28" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((v) => (
          <g key={v}>
            <line x1={v} y1="20" x2={v} y2="580" />
            <line x1="20" y1={v} x2="580" y2={v} />
          </g>
        ))}
      </g>
      <polygon points="80,120 420,60 540,200 500,470 160,520 70,360" fill="var(--serr-metal)" fillOpacity="0.28" stroke="var(--serr-cinza-claro)" strokeOpacity="0.7" strokeWidth="1.5" />
      <polygon className="plate-in" points="200,220 400,190 450,300 380,400 230,410 180,320" fill="var(--serr-cobre)" />
      <polygon points="200,220 400,190 450,300 380,400 230,410 180,320" fill="none" stroke="var(--serr-grafite)" strokeOpacity="0.5" strokeWidth="1.5" transform="translate(10 10)" />
      <g fill="var(--serr-cinza-claro)" stroke="var(--serr-grafite)" strokeWidth="1.5">
        {BOLTS.map(([x, y]) => (
          <polygon key={`${x}-${y}`} points={`${x},${y - 11} ${x + 10},${y - 5.5} ${x + 10},${y + 5.5} ${x},${y + 11} ${x - 10},${y + 5.5} ${x - 10},${y - 5.5}`} />
        ))}
      </g>
      <g className="draw" fill="none" stroke="var(--serr-cobre)" strokeWidth="1.5">
        <path d="M70 560H540M70 548V572M540 548V572" />
        <path d="M44 120V520M32 120H56M32 520H56" />
      </g>
      <g fill="var(--serr-cinza-claro)" fontFamily="var(--font-mono), monospace" fontSize="11" letterSpacing="2" opacity="0.8">
        <text x="260" y="552" textAnchor="middle">470</text>
        <text x="24" y="330" textAnchor="middle" transform="rotate(-90 24 330)">400</text>
      </g>
    </svg>
  );
}

export function RoloteArt() {
  return (
    <svg className="art art-rolote" viewBox="0 0 600 600" {...svgProps}>
      <circle className="spin-slow" cx="320" cy="270" r="190" fill="var(--rol-ambar)" />
      <path className="float" d="M50 390C30 262 135 195 232 228C334 262 388 345 336 448C284 552 90 530 50 390Z" fill="var(--rol-tomate)" />
      <path className="float float-2" d="M358 112C452 70 570 148 548 252C526 346 420 336 380 266C348 212 326 128 358 112Z" fill="var(--rol-tomate)" opacity="0.92" />
      <path d="M80 535C200 478 340 486 530 556" fill="none" stroke="var(--rol-creme)" strokeWidth="22" strokeLinecap="round" />
      <path d="M140 80C210 40 300 48 372 96" fill="none" stroke="var(--rol-creme)" strokeWidth="10" strokeLinecap="round" opacity="0.7" />
      <g fill="var(--rol-creme)">
        <circle cx="500" cy="420" r="9" /> <circle cx="528" cy="388" r="5" /> <circle cx="90" cy="250" r="7" /> <circle cx="470" cy="490" r="4" />
      </g>
    </svg>
  );
}

export function HigienizacaoArt() {
  return (
    <svg className="art art-higienizacao" viewBox="0 0 600 600" {...svgProps}>
      <g fill="none" stroke="var(--hig-turquesa)" strokeWidth="1.5">
        <circle className="ripple" cx="300" cy="230" r="60" />
        <circle className="ripple ripple-2" cx="300" cy="230" r="60" />
        <circle className="ripple ripple-3" cx="300" cy="230" r="60" />
      </g>
      <path className="drop" d="M300 120C300 120 262 172 262 202a38 38 0 0 0 76 0C338 172 300 120 300 120Z" fill="var(--hig-nevoa)" />
      <path className="drop drop-2" d="M170 250C170 250 148 280 148 298a22 22 0 0 0 44 0C192 280 170 250 170 250Z" fill="var(--hig-turquesa)" />
      <path className="drop drop-3" d="M450 200C450 200 432 224 432 238a18 18 0 0 0 36 0C468 224 450 200 450 200Z" fill="var(--hig-nevoa)" opacity="0.85" />
      <g>
        <path className="wave wave-1" d="M-300 430q75-60 150 0t150 0t150 0t150 0t150 0t150 0V620H-300Z" fill="var(--hig-turquesa)" />
        <path className="wave wave-2" d="M-300 470q75 60 150 0t150 0t150 0t150 0t150 0t150 0V620H-300Z" fill="var(--hig-nevoa)" opacity="0.92" />
        <path className="wave wave-3" d="M-300 520q75-40 150 0t150 0t150 0t150 0t150 0t150 0V620H-300Z" fill="var(--hig-branco)" opacity="0.9" />
      </g>
    </svg>
  );
}
