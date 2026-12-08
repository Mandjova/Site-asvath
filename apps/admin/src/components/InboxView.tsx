"use client";

import { useId, useState } from "react";
import { categoryFilters, proposedStatuses } from "@/lib/model";
import type { CategoryFilter } from "@/lib/model";

export function InboxView({ initialCategory }: { initialCategory: CategoryFilter }) {
  const base = useId();
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  const statuses = proposedStatuses[category];
  const activeLabel = categoryFilters.find((c) => c.value === category)?.label ?? "Todas";

  return (
    <div className="inbox">
      <div role="group" aria-label="Categoria" className="tabs">
        {categoryFilters.map((c) => (
          <button
            key={c.value}
            type="button"
            className="tab"
            aria-pressed={category === c.value}
            onClick={() => {
              setCategory(c.value);
              setStatus("");
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()} aria-label="Pesquisar e filtrar submissões">
        <div className="field">
          <label htmlFor={`${base}-q`}>Pesquisar</label>
          <input id={`${base}-q`} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nome, telefone, email ou referência" />
        </div>
        <div className="field">
          <label htmlFor={`${base}-s`}>Estado (propostos)</label>
          <select id={`${base}-s`} value={status} onChange={(e) => setStatus(e.target.value)} disabled={statuses.length === 0}>
            <option value="">{statuses.length === 0 ? "Escolha uma categoria" : "Todos os estados"}</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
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
            <tr>
              <td colSpan={6}>
                <div className="empty" role="status" aria-live="polite">
                  <p className="empty-title">Sem submissões para mostrar</p>
                  <p>
                    Esta interface ainda não está ligada à base de dados (Fase 3). Filtro atual: <strong>{activeLabel}</strong>
                    {status ? <> · estado <strong>{status}</strong></> : null}
                    {query.trim() ? <> · pesquisa <strong>{query.trim()}</strong></> : null}.
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="footnote">Os estados listados são propostas da documentação e aguardam aprovação do responsável (P16).</p>
    </div>
  );
}
