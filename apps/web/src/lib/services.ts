/**
 * Catálogo aprovado (D2: preços públicos; só a Gráfica tem tabela de preços; D3-R1: as outras áreas não têm preços aprovados).
 * Valores transcritos da tabela de preços completa fornecida pelo cliente (catalogo.pdf), em kwanzas. Impressão é por m².
 * Nomes: só normalizada a capitalização (e "de" onde faltava); valores e agrupamentos de topo iguais aos do catálogo.
 * Onde o catálogo traz dois valores (ex.: Roll Up 65.000 / 75.000) a diferença não está explicada: mostra-se os dois e o
 * orçamento confirma qual se aplica.
 * PENDENTE antes do lançamento: confirmar valores atuais, IVA e variações por quantidade/medidas.
 * Nunca incluir dados bancários.
 */
export type MaterialId = "lona" | "vinil" | "vinil-fosco" | "vinil-perfurado";

export interface Material {
  id: MaterialId;
  name: string;
  unit: "m²";
  priceKz: number;
}

export const materials: readonly Material[] = [
  { id: "lona", name: "Lona", unit: "m²", priceKz: 5000 },
  { id: "vinil", name: "Vinil", unit: "m²", priceKz: 5500 },
  { id: "vinil-fosco", name: "Vinil fosco", unit: "m²", priceKz: 10000 },
  { id: "vinil-perfurado", name: "Vinil perfurado", unit: "m²", priceKz: 16950 },
];

/** Formato do catálogo: 5.000,00 Kz (determinístico, sem Intl, para evitar diferenças servidor/cliente). */
export function formatKz(value: number): string {
  const cents = Math.round(value * 100);
  const int = Math.floor(cents / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const dec = (cents % 100).toString().padStart(2, "0");
  return `${int},${dec} Kz`;
}

/** Preço de um item: um valor, ou dois (duas opções/versões, conforme o catálogo). */
export type Prices = readonly [number] | readonly [number, number];

export interface CatalogItem {
  id: string;
  name: string;
  pricesKz: Prices;
}

export interface CatalogGroup {
  id: string;
  title: string;
  items: readonly CatalogItem[];
}

export interface CatalogSection {
  id: "sublimacao" | "diversos" | "design";
  title: string;
  groups: readonly CatalogGroup[];
}

const it = (id: string, name: string, ...pricesKz: [number] | [number, number]): CatalogItem => ({ id, name, pricesKz });

/**
 * Catálogo completo para além dos materiais por m² (`materials`). "Diversos" aparece em duas tabelas no PDF; aqui está
 * arrumado por tipo de produto para se encontrar mais depressa. Ordem dentro de cada grupo: como no catálogo.
 */
export const catalog: readonly CatalogSection[] = [
  {
    id: "sublimacao",
    title: "Sublimação",
    groups: [
      {
        id: "sublimacao-pecas",
        title: "T-shirts e chapéus",
        items: [
          it("tshirt-lacoste", "T-shirt Lacoste", 8000),
          it("tshirt-normal", "T-shirt normal", 3500),
          it("chapeu-renda", "Chapéu (renda)", 2500),
          it("chapeu-normal", "Chapéu (normal)", 5500),
        ],
      },
    ],
  },
  {
    id: "diversos",
    title: "Diversos",
    groups: [
      {
        id: "escritorio",
        title: "Escritório e identificação",
        items: [
          it("agenda-laser", "Agenda (laser)", 15000),
          it("agenda-uv", "Agenda (UV)", 20000),
          it("cartao-visita", "Cartão de visita (10)", 2750),
          it("diploma", "Diploma", 10000),
          it("esferograficas", "Esferográficas", 2500),
          it("passe-pvc", "Passe PVC", 2000, 6000),
          it("quadro-a4", "Quadro A4 (moldura)", 2500),
          it("quadro-digital-a3", "Quadro digital A3", 35000),
        ],
      },
      {
        id: "carimbos",
        title: "Carimbos e QR code",
        items: [
          it("carimbo-grande", "Carimbo – Grande", 25000),
          it("carimbo-medio", "Carimbo – Médio", 20000),
          it("carimbo-pequeno", "Carimbo – Pequeno", 18000),
          it("qr-code", "Criação de QR code", 20000),
        ],
      },
      {
        id: "brindes",
        title: "Brindes personalizados",
        items: [
          it("caneca", "Caneca", 3500),
          it("chavena-magica", "Chávena mágica", 6000),
          it("almofada-magica", "Almofada mágica", 20000),
          it("lancheira", "Lancheira", 7500),
          it("lancheira-termica", "Lancheira térmica (kit)", 15000),
        ],
      },
      {
        id: "obras",
        title: "Obras e capacetes",
        items: [
          it("colete-obras", "Colete de obras", 4000),
          it("colete-multibolso", "Colete multibolso (sublimação)", 6000),
          it("estampa-capacete", "Estampa de capacete", 2750),
          it("personalizacao-capacete", "Personalização de capacete", 3000),
        ],
      },
      {
        id: "publicidade",
        title: "Publicidade e sinalização",
        items: [
          it("roll-up", "Roll Up", 65000, 75000),
          it("balcao-pvc", "Balcão PVC", 75000),
          it("bandeira-normal", "Bandeira (normal)", 55000),
          it("bandeira-executiva", "Bandeira (executiva)", 150000, 200000),
          it("letreiro-luminoso", "Letreiro luminoso", 75000, 100000),
        ],
      },
    ],
  },
  {
    id: "design",
    title: "Design",
    groups: [
      {
        id: "design-criacao",
        title: "Criação gráfica",
        items: [
          it("flyer-disticos-convites", "Criação de flyer / dístico / convites", 8000),
          it("logomarcas", "Logomarcas", 15000, 30000),
          it("capas", "Capas (CD, livros e outros)", 43500),
          it("cartoes-diplomas", "Cartões de visita, diplomas e outros", 5900),
          it("identidade-visual", "Identidade visual", 99999),
        ],
      },
    ],
  },
];

/** "2.000,00 / 6.000,00 Kz" (um valor: "5.000,00 Kz"). Mesmo formato do catálogo. */
export function formatPrices(prices: Prices): string {
  return prices.map((p) => formatKz(p).replace(" Kz", "")).join(" / ") + " Kz";
}

export const catalogItemCount = (section: CatalogSection): number => section.groups.reduce((n, g) => n + g.items.length, 0);
