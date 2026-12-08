import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { UnitTiles } from "@/components/UnitTiles";
import { Reveal } from "@/components/Reveal";
import { CtaBand, Section } from "@/components/ui";
import { areas, quoteHref } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Áreas de atividade",
  description: "As áreas de atividade da ASVATH: Gráfica e aplicação de vinil.",
  path: "/areas",
});

export default function AreasPage() {
  return (
    <>
      <section className="page-hero" data-theme="dark" aria-labelledby="areas-page-title">
        <div className="container">
          <p className="eyebrow" data-rise>Áreas de atividade</p>
          <h1 id="areas-page-title" className="display display-md" data-rise style={{ ["--i" as string]: 1 } as React.CSSProperties}>
            Seis áreas, <em>um padrão</em>.
          </h1>
        </div>
      </section>

      <Section theme="light" labelledBy="areas-list-title">
        <h2 id="areas-list-title" className="sr-only">Lista de áreas</h2>
        <div className="area-panels">
          <Reveal className="area-panel-wrap">
            <article className="area-panel area-grafica" data-theme="grafica-dark">
              <p className="eyebrow">01 · Gráfica</p>
              <h3 className="h2">Impressão com acabamento.</h3>
              <p>{areas[0].summary}</p>
              <Link href="/grafica" className="arrow-link">Ver a Gráfica <ArrowIcon width={18} height={18} /></Link>
            </article>
          </Reveal>
          <Reveal delay={140} className="area-panel-wrap">
            <article className="area-panel area-vinil" data-theme="dark">
              <p className="eyebrow">02 · Aplicação de vinil</p>
              <h3 className="h2">Superfícies que comunicam.</h3>
              <p>{areas[1].summary}</p>
              <Link href="/vinil" className="arrow-link">Ver aplicação de vinil <ArrowIcon width={18} height={18} /></Link>
            </article>
          </Reveal>
        </div>
      </Section>

      <Section theme="dark" labelledBy="areas-units-title">
        <h2 id="areas-units-title" className="eyebrow">Outras áreas</h2>
        <UnitTiles />
      </Section>

      <CtaBand theme="dark" title="Não sabe por onde começar?" text="Descreva o que precisa e indicamos o caminho." href={quoteHref()} label="Pedir orçamento" />
    </>
  );
}
