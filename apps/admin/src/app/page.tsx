import Link from "next/link";
import { loadPool } from "@/lib/server/db";
import { loadDashboard } from "@/lib/server/pg-stores";
import { requireSession } from "@/lib/server/context";
import { categoryLabel } from "@/lib/model";
import { statusLabel } from "@/lib/status-labels";
import { formatDateTime } from "@/lib/service-labels";

export const metadata = { title: "Painel" };
export const dynamic = "force-dynamic";

export default async function Dashboard() {
  await requireSession("submissions.read");
  let data: Awaited<ReturnType<typeof loadDashboard>> | null = null;
  try {
    data = await loadDashboard(await loadPool());
  } catch {
    data = null;
  }

  const cards = [
    { label: "Mensagens novas", href: "/inbox?categoria=mensagens&estado=NEW", value: data?.newMessages },
    { label: "Pedidos de orçamento em aberto", href: "/inbox?categoria=orcamentos", value: data?.openQuotes },
    { label: "Notificações com falha", href: "/inbox", value: data?.failedNotifications },
  ];

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Painel</p>
        <h1>Visão geral</h1>
      </header>

      {data ? null : <p className="notice" role="alert">Não foi possível ler a base de dados. Os valores abaixo não estão disponíveis.</p>}

      <section aria-labelledby="resumo">
        <h2 id="resumo" className="sr-only">Resumo</h2>
        <ul className="stat-grid">
          {cards.map((c) => (
            <li key={c.label} className="stat">
              <Link href={c.href}>
                <span className="stat-value" aria-label={c.value === undefined ? "sem dados" : undefined}>{c.value ?? "—"}</span>
                <span className="stat-label">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="footnote">«Em aberto» inclui Recebido, Em análise, A aguardar informação e Orçamento enviado (definição provisória, a confirmar em P16).</p>
      </section>

      <section aria-labelledby="recentes" className="panel">
        <h2 id="recentes">Submissões recentes</h2>
        {data && data.recent.length > 0 ? (
          <ul className="bullets">
            {data.recent.map((r) => (
              <li key={r.id}>
                <Link href={`/inbox/${r.id}`}>{r.name}</Link> · {categoryLabel[r.category]} · {statusLabel(r.category, r.status)} · {formatDateTime(r.createdAt)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Sem submissões registadas.</p>
        )}
      </section>
    </>
  );
}
