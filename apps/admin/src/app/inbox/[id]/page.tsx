import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/model";
import { STATUS_BY_CATEGORY, statusLabel } from "@/lib/status-labels";
import { formatDateTime, interestLabel, quoteServiceLabel } from "@/lib/service-labels";
import { loadPool } from "@/lib/server/db";
import { loadDetail } from "@/lib/server/pg-stores";
import type { DetailData } from "@/lib/server/pg-stores";
import { requireSession } from "@/lib/server/context";
import { can } from "@/lib/server/auth/permissions";
import { UUID_RE } from "@/lib/server/inbox/service";
import { changeStatusAction } from "./actions";

export const metadata = { title: "Detalhe da submissão" };
export const dynamic = "force-dynamic";

const dash = "—";
const notificationLabel: Record<string, string> = { PENDING: "Pendente", SENDING: "A enviar", SENT: "Enviada", FAILED: "Falhou" };
const errors: Record<string, string> = {
  forbidden: "Não tem permissão para alterar o estado.",
  invalid_status: "Estado inválido para esta submissão.",
  not_found: "Submissão não encontrada.",
  invalid_id: "Referência inválida.",
  unavailable: "Não foi possível guardar a alteração. Tente novamente.",
};

export default async function SubmissionDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession("submissions.read");
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const erro = (await searchParams).erro;

  let d: DetailData | null = null;
  let failed = false;
  try {
    d = await loadDetail(await loadPool(), id);
  } catch {
    failed = true;
  }
  if (!d && !failed) notFound();

  const canChange = can(session.user.role, "submissions.change_status");
  const isQuote = d?.category === "QUOTE_REQUEST";

  return (
    <>
      <nav aria-label="Localização" className="crumbs">
        <Link href="/inbox">Caixa de entrada</Link> <span aria-hidden="true">/</span> <span>Detalhe</span>
      </nav>
      <header className="page-head">
        <p className="eyebrow">{d ? categoryLabel[d.category] : "Submissão"}</p>
        <h1>Referência {id.slice(0, 8)}</h1>
      </header>

      {failed || !d ? <p className="notice" role="alert">Não foi possível ler a base de dados.</p> : null}
      {typeof erro === "string" && errors[erro] ? <p className="notice" role="alert">{errors[erro]}</p> : null}

      {d ? (
        <div className="detail-grid">
          <section className="panel" aria-labelledby="d-contact">
            <h2 id="d-contact">Contacto</h2>
            <dl className="kv">
              <div><dt>Nome</dt><dd>{d.name}</dd></div>
              <div><dt>Telefone</dt><dd>{d.phone ?? dash}</dd></div>
              <div><dt>Email</dt><dd>{d.email ?? dash}</dd></div>
              <div><dt>Categoria</dt><dd>{categoryLabel[d.category]}</dd></div>
              <div><dt>Recebido em</dt><dd>{formatDateTime(d.createdAt)}</dd></div>
            </dl>
          </section>

          <section className="panel" aria-labelledby="d-quote">
            <h2 id="d-quote">{isQuote ? "Pedido de orçamento" : "Assunto"}</h2>
            <dl className="kv">
              {isQuote ? (
                <>
                  <div><dt>Tipo de serviço</dt><dd>{quoteServiceLabel(d.quoteServiceType) ?? dash}</dd></div>
                  <div><dt>Medidas</dt><dd>{d.quoteMeasures ?? dash}</dd></div>
                  <div><dt>Quantidade</dt><dd>{d.quoteQuantity ?? dash}</dd></div>
                  <div><dt>Prazo pretendido</dt><dd>{d.quoteDeadline ?? dash}</dd></div>
                </>
              ) : (
                <div><dt>Serviço de interesse</dt><dd>{interestLabel(d.serviceInterest) ?? dash}</dd></div>
              )}
            </dl>
          </section>

          <section className="panel wide" aria-labelledby="d-msg">
            <h2 id="d-msg">Mensagem</h2>
            {/* texto puro: o React escapa o conteúdo; nunca HTML injectado */}
            <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{d.message ?? dash}</p>
          </section>

          <section className="panel" aria-labelledby="d-status">
            <h2 id="d-status">Estado e histórico</h2>
            <p className="muted">Estado atual: {statusLabel(d.category, d.status)}</p>
            {canChange ? (
              <form action={changeStatusAction} className="status-form">
                <input type="hidden" name="csrf" value={session.csrfToken} />
                <input type="hidden" name="id" value={d.id} />
                <div className="field">
                  <label htmlFor="to">Novo estado (provisórios)</label>
                  <select id="to" name="to" defaultValue="" required>
                    <option value="" disabled>Escolha…</option>
                    {STATUS_BY_CATEGORY[d.category].filter((s) => s.code !== d.status).map((s) => (
                      <option key={s.code} value={s.code}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="tab">Guardar estado</button>
              </form>
            ) : null}
            <ol className="timeline" aria-label="Histórico de operações">
              {d.history.length === 0 ? (
                <li className="muted">Sem alterações de estado registadas.</li>
              ) : (
                d.history.map((h, i) => (
                  <li key={i}>
                    {formatDateTime(h.at)} · {h.from ? `${statusLabel(d.category, h.from)} → ` : ""}{statusLabel(d.category, h.to)} · {h.actor ?? "sistema"}
                  </li>
                ))
              )}
            </ol>
          </section>

          <section className="panel" aria-labelledby="d-mail">
            <h2 id="d-mail">Notificação por email</h2>
            <p className="muted">
              Estado de envio: {d.notification ? `${notificationLabel[d.notification.status] ?? d.notification.status} (${d.notification.attempts} tentativa(s))` : dash}
            </p>
          </section>
        </div>
      ) : null}
    </>
  );
}
