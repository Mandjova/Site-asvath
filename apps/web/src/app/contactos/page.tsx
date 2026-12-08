import { ContactPanel } from "@/components/ContactPanel";
import { IntegratedForm } from "@/components/IntegratedForm";
import { Section } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contactos e pedido de orçamento",
  description: "Contactos da ASVATH, no Namibe: telefone, WhatsApp, email, horário, como chegar e formulário de mensagem ou pedido de orçamento.",
  path: "/contactos",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ContactosPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const quote = first(sp.modalidade) === "orcamento";
  const servico = first(sp.servico);

  return (
    <>
      <section className="page-hero" data-theme="dark" aria-labelledby="contactos-title">
        <div className="container">
          <p className="eyebrow" data-rise>Contactos</p>
          <h1 id="contactos-title" className="display display-md" data-rise style={{ ["--i" as string]: 1 } as React.CSSProperties}>
            Fale <em>connosco</em>.
          </h1>
        </div>
      </section>

      <Section theme="light" labelledBy="formulario-region">
        <h2 id="formulario-region" className="sr-only">Formulário e contactos</h2>
        <div className="contact-grid">
          <IntegratedForm
            initialModality={quote ? "QUOTE_REQUEST" : "CONTACT_MESSAGE"}
            initialServiceInterest={servico === "grafica" ? "GRAFICA" : servico === "vinil" ? "VINIL" : ""}
            initialQuoteService={servico === "vinil" ? "APLICACAO_VINIL" : ""}
          />
          <ContactPanel />
        </div>
      </Section>
    </>
  );
}
