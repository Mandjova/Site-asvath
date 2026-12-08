import Image from "next/image";
import { portfolioItems } from "@/lib/portfolio";
import type { PortfolioItem } from "@/lib/portfolio";

export function Gallery({ area }: { area?: PortfolioItem["area"] }) {
  const items = portfolioItems.filter((i) => !area || i.area === area);

  if (items.length === 0) {
    return (
      <div className="gallery-empty" role="note">
        <div className="gallery-frame" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div>
          <p className="h3">Galeria em preparação</p>
          <p>
            Os trabalhos serão publicados depois de confirmada a autorização dos clientes e dos direitos das
            imagens. Para ver exemplos neste momento, contacte-nos.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul className="gallery-grid">
      {items.map((item) => (
        <li key={item.id}>
          <figure>
            <Image src={item.image.src} alt={item.image.alt} width={item.image.width} height={item.image.height} sizes="(min-width: 900px) 33vw, 100vw" loading="lazy" />
            <figcaption>
              <strong>{item.title}</strong>
              {item.caption ? <span>{item.caption}</span> : null}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
