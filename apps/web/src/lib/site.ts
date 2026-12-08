import { units } from "./units";

/** Dados empresariais CONFIRMADOS (docs v0.9: D4, D8, D10, P5, P10). Não inventar dados adicionais. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const company = {
  brand: "ASVATH",
  legalName: "ASVATH Comércio e Prestação de Serviços (SU) Lda.",
  tagline: "Architecture of Possibilities",
  address: {
    street: "Avenida Joaquim Morais, Esperança Business Center",
    locality: "Namibe",
    country: "Angola",
  },
  phones: [
    { display: "+244 947 908 720", tel: "+244947908720" },
    { display: "+244 930 744 474", tel: "+244930744474" },
  ],
  /** WhatsApp confirmado apenas para este número (P10 pendente para o outro). */
  whatsapp: { display: "+244 947 908 720", url: "https://wa.me/244947908720" },
  /** Email provisório (P5: domínio profissional pendente). */
  email: "asvathcosta15@gmail.com",
  /** Link fornecido pelo cliente. Nome exato no Google Maps por verificar (P2). */
  mapsUrl: "https://maps.app.goo.gl/xCM4varkosCs9vML9",
  /** Coordenadas registadas na v0.8 a partir do link; confirmar antes da publicação definitiva. */
  routeUrl: "https://www.google.com/maps/dir/?api=1&destination=-15.203038,12.154146",
  hours: [
    { days: "Segunda a sábado", time: "08h00–12h30 e 14h00–16h00" },
    { days: "Domingo e feriados", time: "Fechado" },
  ],
} as const;

export const quoteHref = (servico?: "grafica" | "vinil") =>
  `/contactos?modalidade=orcamento${servico ? `&servico=${servico}` : ""}#formulario`;

export const areas = [
  {
    id: "grafica",
    href: "/grafica",
    name: "Gráfica",
    summary: "Impressão e materiais promocionais com bom acabamento.",
  },
  {
    id: "vinil",
    href: "/vinil",
    name: "Aplicação de vinil",
    summary: "Personalização de viaturas, vitrines e fachadas.",
  },
] as const;

export const mainNav = [
  { href: "/sobre", label: "Sobre" },
  { href: "/portfolio", label: "Portefólio" },
  { href: "/contactos", label: "Contactos" },
] as const;

export const audience = "particulares, empresas, instituições e comércios";

/** Todas as áreas com página (D3-R1): duas com conteúdo comercial aprovado e quatro com informação em preparação. */
export const allAreas = [
  ...areas.map((a) => ({ id: a.id as string, href: a.href as string, name: a.name as string, summary: a.summary as string })),
  ...units.map((u) => ({ id: u.id as string, href: u.href as string, name: u.name, summary: "Informação em preparação." })),
];
