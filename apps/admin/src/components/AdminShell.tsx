"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

const links = [
  { href: "/", label: "Painel", match: (p: string) => p === "/" },
  { href: "/inbox", label: "Caixa de entrada", match: (p: string) => p.startsWith("/inbox") },
] as const;

const quick = [
  { href: "/inbox?categoria=mensagens", label: "Mensagens" },
  { href: "/inbox?categoria=orcamentos", label: "Pedidos de orçamento" },
] as const;

const roleLabel = { ADMIN: "Administrador", OPERATOR: "Operador", READER: "Leitor" } as const;

export function AdminShell({
  children,
  user,
  csrf,
  logoutAction,
}: {
  children: ReactNode;
  user: { name: string; role: keyof typeof roleLabel };
  csrf: string;
  logoutAction: (formData: FormData) => void | Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="admin" data-open={open ? "true" : undefined}>
      <a className="skip-link" href="#conteudo">
        Saltar para o conteúdo
      </a>
      <aside className="sidebar" data-theme="dark" id="admin-nav" aria-label="Navegação do painel">
        <p className="sidebar-brand">
          ASVATH <span>Administração</span>
        </p>
        <nav aria-label="Principal">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={l.match(pathname) ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="sidebar-group">Categorias</p>
          <ul>
            {quick.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="admin-main" data-theme="light">
        <header className="topbar">
          <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((v) => !v)}>
            {open ? "Fechar menu" : "Menu"}
          </button>
          <p className="preview-banner" role="note">
            {user.name} · {roleLabel[user.role]}
          </p>
          <form action={logoutAction}>
            <input type="hidden" name="csrf" value={csrf} />
            <button type="submit" className="tab">Terminar sessão</button>
          </form>
        </header>
        <main id="conteudo" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
