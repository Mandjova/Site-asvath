import { Gallery } from "./Gallery";
import { ParticleField } from "./particles/ParticleField";

import { Reveal } from "./Reveal";
import { ButtonLink, CtaBand, Section, SectionHead, rise } from "./ui";
import { FarmaciaArt, HigienizacaoArt, RoloteArt, SerralhariaArt } from "./UnitArt";
import { company } from "@/lib/site";
import { pendingBlocks, units } from "@/lib/units";
import type { UnitId } from "@/lib/units";

const arts: Record<UnitId, () => React.ReactNode> = {
  farmacia: () => <FarmaciaArt />,
  serralharia: () => <SerralhariaArt />,
  restaurante: () => <RoloteArt />,
  higienizacao: () => <HigienizacaoArt />,
};

/**
 * Página de uma área aprovada em D3-R1. Hero e composição próprios (CSS por .u-<id>); conteúdo factual apenas.
 * Serviços, catálogo, preços e galeria aparecem como estruturas «por publicar» até existir conteúdo aprovado.
 */
export function UnitPage({ id }: { id: UnitId }) {
  const unit = units.find((u) => u.id === id);
  if (!unit) return null;
  return (
    <>
      <section className={`u-hero u-${id}`} data-theme={unit.dark} aria-labelledby="unit-title">
        <ParticleField variant={id} />
        <div className="container u-hero-grid">
          <div className="u-copy">
            <p className="eyebrow" data-rise>Área ASVATH</p>
            <h1 id="unit-title" className="display u-name" data-rise style={rise(1)}>
              {unit.name}
            </h1>
            <p className="lead" data-rise style={rise(2)}>{unit.identity}</p>
            <div className="hero-actions" data-rise style={rise(3)}>
              <ButtonLink href="/contactos">Falar connosco</ButtonLink>
              <ButtonLink href="/areas" variant="ghost">Todas as áreas</ButtonLink>
            </div>
          </div>
          <div className="u-art" data-rise style={rise(2)}>{arts[id]()}</div>
        </div>
      </section>

      <Section theme={unit.light} labelledBy="u-area-title">
        <div className="split">
          <Reveal>
            <SectionHead id="u-area-title" eyebrow="A área" title={<>Informação em <em>preparação</em>.</>} />
          </Reveal>
          <Reveal delay={120}>
            <p className="lead">
              A informação detalhada desta área está em preparação e será publicada depois de validada.
            </p>
            <p>
              A ASVATH atende no Namibe, no Esperança Business Center, na Avenida Joaquim Morais. Para saber mais, fale connosco por
              telefone ({company.phones[0].display}), WhatsApp ou email.
            </p>
            <ButtonLink href="/contactos#como-chegar" variant="ghost">Como chegar</ButtonLink>
          </Reveal>
        </div>
      </Section>

      <Section theme={unit.dark} labelledBy="u-pending-title">
        <Reveal>
          <SectionHead id="u-pending-title" eyebrow="Conteúdo" title="O que será publicado aqui." />
        </Reveal>
        <ul className="pending-list">
          {pendingBlocks.map((b, i) => (
            <li key={b.id}>
              <Reveal delay={i * 100} className="pending-row">
                <h3 className="h3">{b.title}</h3>
                <p>{b.note}</p>
                <span className="pending-tag">Por publicar</span>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section theme={unit.light} labelledBy="u-gal-title">
        <Reveal>
          <SectionHead id="u-gal-title" eyebrow="Trabalhos" title="Galeria" />
        </Reveal>
        <Reveal delay={100}>
          <Gallery area={id} />
        </Reveal>
      </Section>

      <CtaBand theme={unit.dark} title="Quer saber mais?" text="Envie-nos uma mensagem ou fale connosco." href="/contactos" label="Falar connosco" />
    </>
  );
}
