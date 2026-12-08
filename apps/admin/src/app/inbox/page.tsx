import { InboxView } from "@/components/InboxView";
import { categoryFromParam } from "@/lib/model";
import { loadPool } from "@/lib/server/db";
import { requireSession } from "@/lib/server/context";
import { PAGE_SIZE, buildListQuery } from "@/lib/server/inbox/service";
import { mapListRow } from "@/lib/server/pg-stores";
import type { ListRow } from "@/lib/server/pg-stores";

export const metadata = { title: "Caixa de entrada" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function InboxPage({ searchParams }: { searchParams: SearchParams }) {
  await requireSession("submissions.read");
  const sp = await searchParams;
  const category = categoryFromParam(one(sp.categoria));
  const status = one(sp.estado).slice(0, 40);
  const query = one(sp.q).slice(0, 100);
  const page = Math.max(1, Math.min(10_000, Number.parseInt(one(sp.pagina), 10) || 1));

  const q = buildListQuery({ category: category === "ALL" ? undefined : category, status, q: query, page });
  let rows: ListRow[] = [];
  let total = 0;
  let error = false;
  try {
    const pool = await loadPool();
    const [list, count] = await Promise.all([pool.query(q.text, q.values), pool.query(q.countText, q.countValues)]);
    rows = list.rows.map(mapListRow).filter((r): r is ListRow => r !== null);
    total = typeof count.rows[0]?.total === "number" ? count.rows[0].total : rows.length;
  } catch {
    error = true;
  }

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Caixa de entrada</p>
        <h1>Submissões</h1>
      </header>
      <InboxView category={category} status={status} query={query} page={page} pageSize={PAGE_SIZE} total={total} rows={rows} error={error} />
    </>
  );
}
