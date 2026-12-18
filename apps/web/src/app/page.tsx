import Image from "next/image";
import Link from "next/link";
import { ArchitectureArt } from "@/components/ArchitectureArt";
import { UnitTiles } from "@/components/UnitTiles";
import { Gallery } from "@/components/Gallery";
import { HeroStage } from "@/components/HeroStage";
import { ParticleField } from "@/components/particles/ParticleField";
import { ArrowIcon, ClockIcon, ChatIcon, PinIcon } from "@/components/icons";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, CtaBand, Section, SectionHead, rise } from "@/components/ui";
import { areas, audience, company, quoteHref } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "ASVATH — impressão, materiais promocionais e aplicação de vinil",
  description: "ASVATH, Namibe: impressão e materiais promocionais com bom acabamento, e personalização de viaturas, vitrines e fachadas.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <section className="hero" data-theme="dark" aria-labelledby="hero-title">
        <ParticleField variant="corporate" />
        <HeroStage>
          <div className="hero-wordmark" aria-hidden="true">
            ASVATH
          </div>
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow" data-rise style={rise(0)}>
                Namibe · Angola
              </p>
              <h1 id="hero-title" className="display">
                <span className="line" data-rise style={rise(1)}>
                  Damos forma à
                </span>
                <span className="line" data-rise style={rise(2)}>
                  presença da sua <em>marca</em>.
                </span>
              </h1>
              <p className="lead" data-rise style={rise(3)}>
                Impressão, materiais promocionais e aplicação de vinil para {audience}.
              </p>
              <div className="hero-actions" data-rise style={rise(4)}>
                <ButtonLink href={quoteHref()}>Pedir orçamento</ButtonLink>
                <ButtonLink href="/areas" variant="ghost">
                  Ver as áreas
                </ButtonLink>
              </div>
            </div>
            <div className="hero-art" data-rise style={rise(2)}>
              <ArchitectureArt />
              <div className="logo-plate layer" style={{ ["--d" as string]: -14 } as React.CSSProperties}>
                <Image src="/brand/asvath-logo-claro.png" alt="Logótipo ASVATH" width={865} height={472} priority sizes="(min-width: 900px) 360px, 62vw" />
              </div>
            </div>
          </div>
        </HeroStage>
      </section>

      <Section theme="light" labelledBy="empresa-title">
        <div className="split">
          <Reveal>
            <SectionHead id="empresa-title" eyebrow="A empresa" title={<>Uma presença construída com <em>precisão</em>.</>} />
          </Reveal>
          <Reveal delay={120}>
            <p className="lead">
              A {company.legalName} atende no Namibe, no Esperança Business Center, na Avenida Joaquim Morais.
              Trabalhamos com {audience}.
            </p>
            <p>
              Dois campos de atividade: a gráfica, para impressão e materiais promocionais, e a aplicação de vinil,
              para viaturas, vitrines e fachadas.
            </p>
            <ButtonLink href="/sobre" variant="ghost">
              Conhecer a ASVATH
            </ButtonLink>
          </Reveal>
        </div>
      </Section>

      <Section theme="dark" labelledBy="areas-title" className="areas-section">
        <Reveal>
          <SectionHead id="areas-title" eyebrow="Áreas de atividade" title="Seis áreas, uma só assinatura." />
        </Reveal>
        <div className="area-panels">
          <Reveal className="area-panel-wrap">
            <article className="area-panel area-grafica" data-theme="grafica-dark">
              <p className="eyebrow">01 · Gráfica</p>
              <h3 className="h2">Impressão com acabamento.</h3>
              <p>{areas[0].summary}</p>
              <Link href="/grafica" className="arrow-link">
                Ver a Gráfica <ArrowIcon width={18} height={18} />
              </Link>
            </article>
          </Reveal>
          <Reveal delay={140} className="area-panel-wrap">
            <article className="area-panel area-vinil" data-theme="light">
              <p className="eyebrow">02 · Aplicação de vinil</p>
              <h3 className="h2">Superfícies que comunicam.</h3>
              <p>{areas[1].summary}</p>
              <Link href="/vinil" className="arrow-link">
                Ver aplicação de vinil <ArrowIcon width={18} height={18} />
              </Link>
            </article>
          </Reveal>
        </div>
        <div className="tiles-head">
          <Reveal>
            <p className="eyebrow">Outros universos</p>
          </Reveal>
        </div>
        <UnitTiles />
      </Section>

      <Section theme="light" labelledBy="valor-title">
        <Reveal>
          <SectionHead id="valor-title" eyebrow="Proposta" title="O essencial, bem executado." />
        </Reveal>
        <ol className="manifesto">
          {[
            ["01", "Impressão e materiais promocionais com bom acabamento."],
            ["02", "Personalização de viaturas, vitrines e fachadas."],
            ["03", "Visibilidade para a marca de quem nos procura."],
          ].map(([n, t], i) => (
            <li key={n}>
              <Reveal delay={i * 110}>
                <span className="num-large" aria-hidden="true">
                  {n}
                </span>
                <p className="manifesto-text">{t}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section theme="dark" labelledBy="trabalhos-title">
        <Reveal>
          <SectionHead id="trabalhos-title" eyebrow="Trabalhos" title="Portefólio" />
        </Reveal>
        <Reveal delay={100}>
          <Gallery />
        </Reveal>
      </Section>

      <Section theme="light" labelledBy="atendimento-title">
        <Reveal>
          <SectionHead id="atendimento-title" eyebrow="Atendimento" title="Venha ter connosco." />
        </Reveal>
        <div className="facts">
          <Reveal className="fact">
            <PinIcon />
            <h3 className="h4">Onde</h3>
            <p>
              {company.address.street}, {company.address.locality}, {company.address.country}
            </p>
            <Link href="/contactos#como-chegar" className="arrow-link">
              Como chegar <ArrowIcon width={18} height={18} />
            </Link>
          </Reveal>
          <Reveal delay={100} className="fact">
            <ClockIcon />
            <h3 className="h4">Quando</h3>
            {company.hours.map((h) => (
              <p key={h.days}>
                {h.days}: <strong>{h.time}</strong>
              </p>
            ))}
          </Reveal>
          <Reveal delay={200} className="fact">
            <ChatIcon />
            <h3 className="h4">Falar connosco</h3>
            {company.phones.map((p) => (
              <p key={p.tel}>
                <a href={`tel:${p.tel}`}>{p.display}</a>
              </p>
            ))}
            <p>
              <a href={company.whatsapp.url} target="_blank" rel="noopener noreferrer">
                WhatsApp {company.whatsapp.display}
              </a>
            </p>
          </Reveal>
        </div>
      </Section>

      <CtaBand theme="dark" title="Tem um projeto em mente?" text="Peça um orçamento ou envie-nos uma mensagem." href={quoteHref()} label="Pedir orçamento" />
    </>
  );
}
