import Link from "next/link";

export const metadata = { title: "Painel" };

const cards = [
  { label: "Mensagens novas", href: "/inbox?categoria=mensagens" },
  { label: "Pedidos de orçamento em aberto", href: "/inbox?categoria=orcamentos" },
  { label: "Notificações com falha", href: "/inbox" },
] as const;

export default function Dashboard() {
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Painel</p>
        <h1>Visão geral</h1>
      </header>

      <section aria-labelledby="resumo">
        <h2 id="resumo" className="sr-only">Resumo</h2>
        <ul className="stat-grid">
          {cards.map((c) => (
            <li key={c.label} className="stat">
              <Link href={c.href}>
                <span className="stat-value" aria-label="sem dados">—</span>
                <span className="stat-label">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="footnote">Sem ligação à base de dados: os valores só existirão quando a Fase 3 estiver integrada.</p>
      </section>

      <section aria-labelledby="previsto" className="panel">
        <h2 id="previsto">O que este painel vai gerir</h2>
        <ul className="bullets">
          <li>Mensagens de contacto e pedidos de orçamento numa caixa de entrada com categorias distintas.</li>
          <li>Pesquisa, filtros e detalhe de cada submissão.</li>
          <li>Estados e histórico de operações.</li>
          <li>Estado das notificações por email.</li>
        </ul>
        <p className="footnote">Autenticação e autorização: pendentes (P12). Não expor esta aplicação publicamente até estarem implementadas.</p>
      </section>
    </>
  );
}
