import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowIcon } from "./icons";
import { Reveal } from "./Reveal";

export type Theme =
  | "dark" | "light" | "grafica-dark" | "grafica-light"
  | "farmacia-dark" | "farmacia-light" | "serralharia-dark" | "serralharia-light"
  | "restaurante-dark" | "restaurante-light" | "higienizacao-dark" | "higienizacao-light";

export const rise = (i: number): CSSProperties => ({ ["--i" as string]: i }) as CSSProperties;

export function Section({
  theme,
  id,
  labelledBy,
  className,
  children,
}: {
  theme: Theme;
  id?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} data-theme={theme} aria-labelledby={labelledBy} className={`section ${className ?? ""}`.trim()}>
      <div className="container">{children}</div>
    </section>
  );
}

export function SectionHead({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <Reveal kind="mask" className="mask-wrap">
        <h2 id={id} className="h2">
          {title}
        </h2>
      </Reveal>
      {children ? <div className="section-head-body">{children}</div> : null}
    </header>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  children,
  arrow = true,
  small = false,
}: {
  href: string;
  variant?: "primary" | "ghost";
  children: ReactNode;
  arrow?: boolean;
  small?: boolean;
}) {
  const cls = `btn btn-${variant}${small ? " btn-sm" : ""}`;
  const external = /^(https?:|mailto:|tel:)/.test(href);
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <ArrowIcon width={18} height={18} /> : null}
    </>
  );
  return external ? (
    <a className={cls} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>
      {content}
    </a>
  ) : (
    <Link className={cls} href={href}>
      {content}
    </Link>
  );
}

export function CtaBand({
  theme,
  title,
  text,
  href,
  label,
}: {
  theme: Theme;
  title: string;
  text: string;
  href: string;
  label: string;
}) {
  return (
    <section data-theme={theme} className="section cta-band" aria-labelledby="cta-title">
      <div className="container cta-grid">
        <div>
          <h2 id="cta-title" className="h2">
            {title}
          </h2>
          <p className="lead">{text}</p>
        </div>
        <ButtonLink href={href}>{label}</ButtonLink>
      </div>
    </section>
  );
}
