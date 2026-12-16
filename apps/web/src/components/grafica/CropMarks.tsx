/**
 * Marcas de corte (crop marks) nos quatro cantos do contentor pai (que deve ser `position: relative`).
 * Decorativo: aria-hidden, sem eventos. Cor herdada (`currentColor`); tamanho e afastamento em styles/grafica.css.
 */
export function CropMarks({ className }: { className?: string }) {
  return (
    <span className={`g-crops ${className ?? ""}`.trim()} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
