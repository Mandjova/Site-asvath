export const metadata = { title: "Acesso negado" };

export default function Forbidden() {
  return (
    <section className="panel">
      <h1>Acesso negado</h1>
      <p>A sua conta não tem permissão para esta área.</p>
    </section>
  );
}
