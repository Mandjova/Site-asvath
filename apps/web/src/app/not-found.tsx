import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="page-hero" data-theme="dark" aria-labelledby="nf-title">
      <div className="container">
        <p className="eyebrow">Erro 404</p>
        <h1 id="nf-title" className="display display-md">
          Página não <em>encontrada</em>.
        </h1>
        <p className="lead">A página que procura não existe ou foi movida.</p>
        <ButtonLink href="/">Voltar ao início</ButtonLink>
      </div>
    </section>
  );
}
