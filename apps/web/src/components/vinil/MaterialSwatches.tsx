import type { CSSProperties } from "react";

/**
 * Acabamentos de vinil como amostras cortadas na diagonal (ilustração conceptual; sem preços, sem especificações).
 * Os nomes são exactamente os do catálogo (lib/services.ts). Mesma cor, acabamento diferente.
 */
const ITEMS = [
  { cls: "vm-gloss", name: "Vinil" },
  { cls: "vm-matte", name: "Vinil fosco" },
  { cls: "vm-perf", name: "Vinil perfurado" },
] as const;

export function MaterialSwatches() {
  return (
    <ul className="vm-list" aria-label="Materiais de vinil">
      {ITEMS.map((m, i) => (
        <li key={m.cls} className={`vm ${m.cls}`} style={{ "--n": i } as CSSProperties}>
          <span className="vm-film" aria-hidden="true" />
          <span className="vm-name">{m.name}</span>
        </li>
      ))}
    </ul>
  );
}
