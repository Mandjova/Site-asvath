import Link from "next/link";
import { categoryFilters, categoryLabel } from "@/lib/model";
import type { CategoryFilter } from "@/lib/model";
import { STATUS_BY_CATEGORY, statusLabel } from "@/lib/status-labels";
import { formatDateTime, interestLabel, quoteServiceLabel } from "@/lib/service-labels";
import type { ListRow } from "@/lib/server/pg-stores";

export interface InboxProps {
  category: CategoryFilter;
  status: string;
  query: string;
  page: number;
  pageSize: number;
  total: number;
  rows: ListRow[];
  error: boolean;
}

function href(p: { category: CategoryFilter; status?: string; q?: string; page?: number }): string {
  const u = new URLSearchParams();
  const param = categoryFilters.find((c) => c.value === p.category)?.param;
  if (param) u.set("categoria", param);
  if (p.status) u.set("estado", p.status);
  if (p.q) u.set("q", p.q);
  if (p.page && p.page > 1) u.set("pagina", String(p.page));
  const s = u.toString();
  return s ? `/inbox?${s}` : "/inbox";
}

/** Componente de servidor: filtros por GET (sem JavaScript), dados reais da base de dados. */
export function InboxView({ category, status, query, page, pageSize, total, rows, error }: InboxProps) {
  const statuses = category === "ALL" ? [] : STATUS_BY_CATEGORY[category];
  const activeLabel = categoryFilters.find((c) => c.value === category)?.label ?? "Todas";
  const param = categoryFilters.find((c) => c.value === category)?.param ?? "";
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="inbox">
      <div role="group" aria-label="Categoria" className="tabs">
        {categoryFilters.map((c) => (
          <Link key={c.value} className="tab" href={href({ category: c.value })} aria-current={category === c.value ? "true" : undefined}>
            {c.label}
          </Link>
        ))}
      </div>

      <form className="filters" role="search" method="get" action="/inbox" aria-label="Pesquisar e filtrar submissões">
        {param ? <input type="hidden" name="categoria" value={param} /> : null}
        <div className="field">
          <label htmlFor="q">Pesquisar</label>
          <input id="q" name="q" type="search" defaultValue={query} maxLength={100} placeholder="Nome, telefone, email ou referência" />
        </div>
        <div className="field">
          <label htmlFor="estado">Estado (provisórios)</label>
          <select id="estado" name="estado" defaultValue={status} disabled={statuses.length === 0}>
            <option value="">{statuses.length === 0 ? "Escolha uma categoria" : "Todos os estados"}</option>
            {statuses.map((s) => (
              <option key={s.code} value={s.code}>{s.label}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="tab">Filtrar</button>
      </form>

      <div className="table-wrap">
        <table className="data-table">
          <caption className="sr-only">Submissões recebidas</caption>
          <thead>
            <tr>
              <th scope="col">Referência</th>
              <th scope="col">Tipo</th>
              <th scope="col">Cliente</th>
              <th scope="col">Serviço</th>
              <th scope="col">Recebido em</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty" role="status" aria-live="polite">
                    <p className="empty-title">{error ? "Não foi possível ler a base de dados" : "Sem submissões para mostrar"}</p>
                    <p>
                      Filtro atual: <strong>{activeLabel}</strong>
                      {status ? <> · estado <strong>{statusLabel(category === "ALL" ? "CONTACT_MESSAGE" : category, status)}</strong></> : null}
                      {query ? <> · pesquisa <strong>{query}</strong></> : null}.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/inbox/${r.id}`}>{r.id.slice(0, 8)}</Link></td>
                  <td>{categoryLabel[r.category]}</td>
                  <td>{r.name}</td>
                  <td>{quoteServiceLabel(r.quoteServiceType) ?? interestLabel(r.serviceInterest) ?? "—"}</td>
                  <td>{formatDateTime(r.createdAt)}</td>
                  <td>{statusLabel(r.category, r.status)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <nav className="pager" aria-label="Paginação">
        {page > 1 ? <Link href={href({ category, status, q: query, page: page - 1 })}>Anterior</Link> : null}
        <span>Página {page} de {pages} · {total} resultado(s)</span>
        {page < pages ? <Link href={href({ category, status, q: query, page: page + 1 })}>Seguinte</Link> : null}
      </nav>
      <p className="footnote">Os estados são provisórios e aguardam aprovação do responsável (P16).</p>
    </div>
  );
}
