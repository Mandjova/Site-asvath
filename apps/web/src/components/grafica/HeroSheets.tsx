import { CropMarks } from "./CropMarks";

/**
 * Mesa de impressão do Hero da Gráfica: folhas sobrepostas, marcas de corte, registo, «G» tipográfico, ponto de impacto
 * (laranja) e barra de cores com a paleta oficial. Puramente decorativo (aria-hidden). Entra pela coreografia global do Hero
 * (--hero-t0, ver styles/grafica.css); sem JavaScript tudo fica no estado final.
 */
export function HeroSheets() {
  return (
    <div className="gh-art" aria-hidden="true">
      <div className="gh-sheet gh-sheet-back" />
      <div className="gh-sheet gh-sheet-mid" />
      <div className="gh-sheet gh-sheet-front">
        <span className="gh-letter">G</span>
        <span className="gh-rule" />
        <span className="gh-cap">Gráfica · ASVATH</span>
        <svg className="gh-reg" viewBox="0 0 40 40" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="20" cy="20" r="9" />
            <path d="M20 2V38M2 20H38" />
          </g>
        </svg>
      </div>
      <span className="gh-dot" />
      <CropMarks className="gh-crops" />
      <div className="gh-strip">
        <span className="gh-sw gh-sw-k" />
        <span className="gh-sw gh-sw-d" />
        <span className="gh-sw gh-sw-c" />
        <span className="gh-sw gh-sw-o" />
      </div>
    </div>
  );
}
