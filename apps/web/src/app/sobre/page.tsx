import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, CtaBand, Section, SectionHead } from "@/components/ui";
import { audience, company, quoteHref } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Sobre a ASVATH",
  description: "A ASVATH Comércio e Prestação de Serviços (SU) Lda., no Namibe: quem somos, o que fazemos e onde estamos.",
  path: "/sobre",
});

export default function SobrePage() {
  return (
    <>
      <section className="page-hero" data-theme="dark" aria-labelledby="sobre-title">
        <div className="container">
          <p className="eyebrow" data-rise>
            Sobre
          </p>
          <h1 id="sobre-title" className="display display-md" data-rise style={{ ["--i" as string]: 1 } as React.CSSProperties}>
            Arquitetura de <em>possibilidades</em>.
          </h1>
          <p className="lead" data-rise style={{ ["--i" as string]: 2 } as React.CSSProperties}>
            {company.legalName}, no Namibe, Angola.
          </p>
        </div>
      </section>

      <Section theme="light" labelledBy="quem-title">
        <div className="split">
          <Reveal>
            <SectionHead id="quem-title" eyebrow="Quem somos" title="Uma empresa do Namibe." />
          </Reveal>
          <Reveal delay={120}>
            <p className="lead">
              A ASVATH presta serviços de impressão e materiais promocionais e de aplicação de vinil, para {audience}.
            </p>
            <p>
              Atendemos no Esperança Business Center, na Avenida Joaquim Morais, no Namibe. A identidade da marca
              inspira-se na arquitetura: composição, precisão e a ideia de que cada projeto é uma construção.
            </p>
          </Reveal>
        </div>
      </Section>

      <Section theme="dark" labelledBy="marca-title">
        <div className="split split-media">
          <Reveal>
            <SectionHead id="marca-title" eyebrow="A marca" title="Architecture of Possibilities" />
            <p>
              O conceito reúne clareza comercial e direção cinematográfica. O dourado champagne é assinatura, usado
              com parcimónia; o carvão e o branco quente organizam o espaço.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="logo-plate logo-plate-static">
              <Image src="/brand/asvath-logo-claro.png" alt="Logótipo ASVATH" width={865} height={472} sizes="(min-width: 900px) 480px, 90vw" />
            </div>
          </Reveal>
        </div>
      </Section>

      <Section theme="light" labelledBy="fazemos-title">
        <Reveal>
          <SectionHead id="fazemos-title" eyebrow="O que fazemos" title="Dois campos de atividade." />
        </Reveal>
        <div className="two-col">
          <Reveal className="card-flat">
            <h3 className="h3">Gráfica</h3>
            <p>Impressão e materiais promocionais com bom acabamento.</p>
            <ButtonLink href="/grafica" variant="ghost" small>Ver a Gráfica</ButtonLink>
          </Reveal>
          <Reveal delay={120} className="card-flat">
            <h3 className="h3">Aplicação de vinil</h3>
            <p>Personalização de viaturas, vitrines e fachadas.</p>
            <ButtonLink href="/vinil" variant="ghost" small>Ver aplicação de vinil</ButtonLink>
          </Reveal>
        </div>
      </Section>

      <CtaBand theme="dark" title="Fale connosco." text="Envie uma mensagem ou peça um orçamento." href={quoteHref()} label="Pedir orçamento" />
    </>
  );
}
