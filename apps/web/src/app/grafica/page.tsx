import { ParticleField } from "@/components/particles/ParticleField";
import type { CSSProperties } from "react";
import { Gallery } from "@/components/Gallery";
import { PriceTable } from "@/components/PriceTable";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, CtaBand, Section, SectionHead, rise } from "@/components/ui";
import { audience, quoteHref } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Gráfica — impressão e materiais promocionais",
  description: "Impressão e materiais promocionais com bom acabamento. Preços de lona e vinil por metro quadrado e pedido de orçamento.",
  path: "/grafica",
});

const registration: CSSProperties = { ["--i" as string]: 0 } as CSSProperties;

export default function GraficaPage() {
  return (
    <>
      <section className="grafica-hero" data-theme="grafica-dark" aria-labelledby="grafica-title">
        <ParticleField variant="grafica" />
        <div className="reg-marks" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="container grafica-hero-grid">
          <div>
            <p className="eyebrow" data-rise style={registration}>Gráfica</p>
            <h1 id="grafica-title" className="display misprint" data-rise style={rise(1)}>
              Impressão com <em>acabamento</em>.
            </h1>
            <p className="lead" data-rise style={rise(2)}>
              Impressão e materiais promocionais com bom acabamento, para {audience}.
            </p>
            <div className="hero-actions" data-rise style={rise(3)}>
              <ButtonLink href={quoteHref("grafica")}>Pedir orçamento</ButtonLink>
              <ButtonLink href="#precos" variant="ghost">Ver preços</ButtonLink>
            </div>
          </div>
          <div className="colorbar" aria-hidden="true" data-rise style={rise(2)}>
            <span style={{ background: "var(--grafica-tinta)", boxShadow: "inset 0 0 0 1px var(--line)" }} />
            <span style={{ background: "var(--grafica-coral)" }} />
            <span style={{ background: "var(--grafica-amarelo-impressao)" }} />
            <span style={{ background: "var(--grafica-papel-natural)" }} />
            <i className="halftone" />
          </div>
        </div>
      </section>

      <Section theme="grafica-light" labelledBy="g-faz-title">
        <div className="split">
          <Reveal>
            <SectionHead id="g-faz-title" eyebrow="O que fazemos" title={<>Do ficheiro ao <em>papel</em>, à lona, ao vinil.</>} />
          </Reveal>
          <Reveal delay={120}>
            <ul className="ruled">
              <li>
                <h3 className="h3">Impressão</h3>
                <p>Impressão com bom acabamento.</p>
              </li>
              <li>
                <h3 className="h3">Materiais promocionais</h3>
                <p>Materiais para dar visibilidade à sua marca.</p>
              </li>
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section theme="grafica-dark" id="precos" labelledBy="g-precos-title">
        <Reveal>
          <SectionHead id="g-precos-title" eyebrow="Catálogo e preços" title="Materiais por metro quadrado.">
            <p>Valores em kwanzas (Kz). Para outros trabalhos ou medidas, peça um orçamento.</p>
          </SectionHead>
        </Reveal>
        <Reveal delay={100}>
          <PriceTable />
        </Reveal>
        <div className="section-cta">
          <ButtonLink href={quoteHref("grafica")}>Pedir orçamento</ButtonLink>
        </div>
      </Section>

      <Section theme="grafica-light" labelledBy="g-gal-title">
        <Reveal>
          <SectionHead id="g-gal-title" eyebrow="Trabalhos" title="Galeria" />
        </Reveal>
        <Reveal delay={100}>
          <Gallery area="grafica" />
        </Reveal>
      </Section>

      <CtaBand theme="grafica-dark" title="Precisa de imprimir?" text="Indique o material, as medidas, a quantidade e o prazo." href={quoteHref("grafica")} label="Pedir orçamento" />
    </>
  );
}
