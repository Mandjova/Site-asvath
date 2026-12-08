"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="page-hero" data-theme="dark" aria-labelledby="err-title">
      <div className="container">
        <p className="eyebrow">Erro</p>
        <h1 id="err-title" className="display display-md">
          Algo <em>correu mal</em>.
        </h1>
        <p className="lead">Não foi possível apresentar esta página. Tente novamente.</p>
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          <span>Tentar novamente</span>
        </button>
      </div>
    </section>
  );
}
