import { InboxView } from "@/components/InboxView";
import { categoryFromParam } from "@/lib/model";

export const metadata = { title: "Caixa de entrada" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function InboxPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const raw = sp.categoria;
  const initial = categoryFromParam(Array.isArray(raw) ? raw[0] : raw);

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Caixa de entrada</p>
        <h1>Submissões</h1>
      </header>
      <InboxView initialCategory={initial} />
    </>
  );
}
