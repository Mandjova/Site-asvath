import { ParticleField } from "@/components/particles/ParticleField";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { Gallery } from "@/components/Gallery";
import { FachadaPictogram, ViaturaPictogram, VitrinePictogram } from "@/components/Pictograms";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, CtaBand, Section, SectionHead, rise } from "@/components/ui";
import { quoteHref } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Aplicação de vinil — viaturas, vitrines e fachadas",
  description: "Personalização de viaturas, vitrines e fachadas com vinil. Peça um orçamento à ASVATH, no Namibe.",
  path: "/vinil",
});

const targets = [
  { id: "viaturas", name: "Viaturas", text: "Personalização de viaturas com a identidade da sua marca.", Icon: ViaturaPictogram },
  { id: "vitrines", name: "Vitrines", text: "Vitrines que comunicam a sua atividade a quem passa.", Icon: VitrinePictogram },
  { id: "fachadas", name: "Fachadas", text: "Fachadas com presença e visibilidade para a marca.", Icon: FachadaPictogram },
] as const;

export default function VinilPage() {
  return (
    <>
      <section className="vinil-hero" data-theme="dark" aria-labelledby="vinil-title">
        <ParticleField variant="grafica" />
        <div className="vinil-bands" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="container vinil-hero-grid">
          <div>
            <p className="eyebrow" data-rise>Aplicação de vinil</p>
            <h1 id="vinil-title" className="display" data-rise style={rise(1)}>
              Superfícies que <em>comunicam</em>.
            </h1>
            <p className="lead" data-rise style={rise(2)}>
              Personalização de viaturas, vitrines e fachadas, e visibilidade para a sua marca.
            </p>
            <div className="hero-actions" data-rise style={rise(3)}>
              <ButtonLink href={quoteHref("vinil")}>Pedir orçamento</ButtonLink>
            </div>
          </div>
          <ul className="vinil-triptych" aria-hidden="true" data-rise style={rise(2)}>
            {targets.map(({ id, Icon }) => (
              <li key={id}>
                <Icon width={72} height={72} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section theme="light" labelledBy="v-onde-title">
        <Reveal>
          <SectionHead id="v-onde-title" eyebrow="Onde aplicamos" title="Três superfícies." />
        </Reveal>
        <ul className="targets">
          {targets.map(({ id, name, text, Icon }, i) => (
            <li key={id}>
              <Reveal delay={i * 110} className="target">
                <Icon />
                <h3 className="h3">{name}</h3>
                <p>{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section theme="dark" labelledBy="v-mat-title">
        <div className="split">
          <Reveal>
            <SectionHead id="v-mat-title" eyebrow="Materiais" title="Vinil, vinil fosco, vinil perfurado." />
          </Reveal>
          <Reveal delay={120}>
            <p className="lead">O preço da aplicação depende do trabalho: peça um orçamento com o serviço, as medidas e o prazo.</p>
            <p>
              Os preços por metro quadrado dos materiais constam do catálogo da Gráfica.
            </p>
            <Link href="/grafica#precos" className="arrow-link">
              Ver preços dos materiais <ArrowIcon width={18} height={18} />
            </Link>
          </Reveal>
        </div>
      </Section>

      <Section theme="light" labelledBy="v-gal-title">
        <Reveal>
          <SectionHead id="v-gal-title" eyebrow="Exemplos" title="Galeria" />
        </Reveal>
        <Reveal delay={100}>
          <Gallery area="vinil" />
        </Reveal>
      </Section>

      <CtaBand theme="dark" title="Vamos personalizar?" text="Indique o que pretende aplicar, as medidas e o prazo." href={quoteHref("vinil")} label="Pedir orçamento" />
    </>
  );
}
