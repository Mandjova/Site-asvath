/**
 * Visuais dos dois serviços confirmados. Decorativos (aria-hidden). Respondem ao relógio do Reveal (data-reveal) por CSS
 * (styles/grafica.css): sem JavaScript, com movimento reduzido ou em modo «none» ficam no estado final, completo.
 */

/** Impressão: folha com três passagens de tinta (laranja, dourado, preto) e registo. */
export function InkVisual() {
  return (
    <div className="gv gv-ink" aria-hidden="true">
      <div className="gv-sheet">
        <span className="gv-band gv-band-1" />
        <span className="gv-band gv-band-2" />
        <span className="gv-band gv-band-3" />
        <svg className="gv-reg" viewBox="0 0 40 40" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="20" cy="20" r="9" />
            <path d="M20 2V38M2 20H38" />
          </g>
        </svg>
        <span className="gv-cap">Impressão</span>
      </div>
    </div>
  );
}

/** Materiais promocionais: camadas de papel recortadas que se abrem em leque. */
export function LayersVisual() {
  return (
    <div className="gv gv-layers" aria-hidden="true">
      <span className="gv-l gv-l-1" />
      <span className="gv-l gv-l-2" />
      <span className="gv-l gv-l-3">
        <span className="gv-cap">Materiais promocionais</span>
      </span>
      <span className="gv-pin" />
    </div>
  );
}
