import { Gallery } from "@/components/Gallery";
import { CtaBand, Section } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Portefólio",
  description: "Trabalhos da ASVATH em impressão, materiais promocionais e aplicação de vinil.",
  path: "/portfolio",
});

export default function PortfolioPage() {
  return (
    <>
      <section className="page-hero" data-theme="dark" aria-labelledby="portfolio-title">
        <div className="container">
          <p className="eyebrow" data-rise>Portefólio</p>
          <h1 id="portfolio-title" className="display display-md" data-rise style={{ ["--i" as string]: 1 } as React.CSSProperties}>
            Trabalhos <em>autorizados</em>.
          </h1>
        </div>
      </section>
      <Section theme="light" labelledBy="portfolio-gal-title">
        <h2 id="portfolio-gal-title" className="sr-only">Galeria de trabalhos</h2>
        <Gallery />
      </Section>
      <CtaBand theme="dark" title="Quer ver mais?" text="Contacte-nos e mostramos exemplos do que fazemos." href="/contactos" label="Contactos" />
    </>
  );
}
