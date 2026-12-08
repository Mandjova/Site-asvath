import Link from "next/link";

export const metadata = { title: "Detalhe da submissão" };

const dash = "—";

export default async function SubmissionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ref = id.slice(0, 64);

  return (
    <>
      <nav aria-label="Localização" className="crumbs">
        <Link href="/inbox">Caixa de entrada</Link> <span aria-hidden="true">/</span> <span>Detalhe</span>
      </nav>
      <header className="page-head">
        <p className="eyebrow">Submissão</p>
        <h1>Referência {ref}</h1>
      </header>

      <p className="notice" role="status">
        Nenhum registo carregado: esta interface ainda não está ligada à base de dados (Fase 3).
      </p>

      <div className="detail-grid">
        <section className="panel" aria-labelledby="d-contact">
          <h2 id="d-contact">Contacto</h2>
          <dl className="kv">
            <div><dt>Nome</dt><dd>{dash}</dd></div>
            <div><dt>Telefone</dt><dd>{dash}</dd></div>
            <div><dt>Email</dt><dd>{dash}</dd></div>
            <div><dt>Categoria</dt><dd>{dash}</dd></div>
            <div><dt>Recebido em</dt><dd>{dash}</dd></div>
          </dl>
        </section>

        <section className="panel" aria-labelledby="d-quote">
          <h2 id="d-quote">Pedido de orçamento</h2>
          <dl className="kv">
            <div><dt>Tipo de serviço</dt><dd>{dash}</dd></div>
            <div><dt>Medidas</dt><dd>{dash}</dd></div>
            <div><dt>Quantidade</dt><dd>{dash}</dd></div>
            <div><dt>Prazo pretendido</dt><dd>{dash}</dd></div>
          </dl>
        </section>

        <section className="panel wide" aria-labelledby="d-msg">
          <h2 id="d-msg">Mensagem</h2>
          <p className="muted">{dash}</p>
        </section>

        <section className="panel" aria-labelledby="d-status">
          <h2 id="d-status">Estado e histórico</h2>
          <p className="muted">Estado atual: {dash}</p>
          <ol className="timeline" aria-label="Histórico de operações">
            <li className="muted">Sem operações registadas.</li>
          </ol>
        </section>

        <section className="panel" aria-labelledby="d-mail">
          <h2 id="d-mail">Notificação por email</h2>
          <p className="muted">Estado de envio: {dash}</p>
        </section>
      </div>
    </>
  );
}
