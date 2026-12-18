import { PriceTable } from "./PriceTable";
import { catalog, catalogItemCount, formatPrices, materials } from "@/lib/services";
import type { CatalogGroup, CatalogSection } from "@/lib/services";

/**
 * Catálogo completo da Gráfica: Impressão (por m², com pictogramas), Sublimação, Diversos (por tipo) e Design.
 * Server Component, sem JavaScript no cliente. Cada bloco é âncora (#cat-...) para a navegação por categorias.
 */
function Items({ group }: { group: CatalogGroup }) {
  return (
    <ul className="cat-list">
      {group.items.map((item) => (
        <li key={item.id}>
          <span className="cat-name">{item.name}</span>
          <span className="cat-price">{formatPrices(item.pricesKz)}</span>
        </li>
      ))}
    </ul>
  );
}

function Block({ section }: { section: CatalogSection }) {
  return (
    <div id={`cat-${section.id}`} className="cat-block" role="group" aria-labelledby={`cat-${section.id}-h`}>
      <h3 id={`cat-${section.id}-h`} className="cat-h">
        {section.title}
      </h3>
      <div className="cat-grid">
        {section.groups.map((g) => (
          <section key={g.id} className="cat-card" aria-labelledby={`${g.id}-h`}>
            <h4 id={`${g.id}-h`}>{g.title}</h4>
            <Items group={g} />
          </section>
        ))}
      </div>
    </div>
  );
}

export function Catalog() {
  const nav = [
    { href: "#cat-impressao", label: "Impressão", count: materials.length },
    ...catalog.map((s) => ({ href: `#cat-${s.id}`, label: s.title, count: catalogItemCount(s) })),
  ];
  const [sublimacao, diversos, design] = [catalog[0]!, catalog[1]!, catalog[2]!];
  return (
    <div className="cat">
      <nav className="cat-nav" aria-label="Categorias do catálogo">
        {nav.map((n) => (
          <a key={n.href} href={n.href}>
            {n.label} <span>{n.count}</span>
          </a>
        ))}
      </nav>

      <div id="cat-impressao" className="cat-block" role="group" aria-labelledby="cat-impressao-h">
        <h3 id="cat-impressao-h" className="cat-h">
          Impressão <small>preço por m²</small>
        </h3>
        <PriceTable />
      </div>

      <Block section={sublimacao} />
      <Block section={diversos} />
      <Block section={design} />

      <p className="cat-note">
        Valores em kwanzas (Kz). Alguns itens têm dois valores: confirme a opção que se aplica ao pedir o orçamento. Para outros
        trabalhos ou medidas, peça um orçamento.
      </p>
    </div>
  );
}
