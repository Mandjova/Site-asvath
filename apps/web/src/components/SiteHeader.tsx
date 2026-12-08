"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { allAreas, mainNav, quoteHref } from "@/lib/site";
import { ChevronIcon, CloseIcon, MenuIcon } from "./icons";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [areasOpen, setAreasOpen] = useState(false);
  const areasRef = useRef<HTMLLIElement>(null);
  const areasPanelId = useId();
  const mobileId = useId();

  useEffect(() => {
    setMenuOpen(false);
    setAreasOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("nav-open", menuOpen);
    return () => document.body.classList.remove("nav-open");
  }, [menuOpen]);

  useEffect(() => {
    if (!areasOpen && !menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAreasOpen(false);
        setMenuOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (areasRef.current && !areasRef.current.contains(e.target as Node)) setAreasOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [areasOpen, menuOpen]);

  const current = (href: string) => (pathname === href ? "page" : undefined);
  const areasActive = allAreas.some((a) => pathname === a.href) || pathname === "/areas";

  return (
    <header className="site-header" data-theme="dark">
      <div className="container header-row">
        <Link href="/" className="brand" aria-label="ASVATH — página inicial">
          ASVATH
        </Link>

        <nav className="nav-desktop" aria-label="Principal">
          <ul>
            <li>
              <Link href="/sobre" aria-current={current("/sobre")}>
                Sobre
              </Link>
            </li>
            <li className="has-panel" ref={areasRef}>
              <button
                type="button"
                className="nav-trigger"
                aria-expanded={areasOpen}
                aria-controls={areasPanelId}
                data-active={areasActive ? "true" : undefined}
                onClick={() => setAreasOpen((v) => !v)}
              >
                Áreas <ChevronIcon width={16} height={16} />
              </button>
              <div id={areasPanelId} className="mega" hidden={!areasOpen}>
                <ul>
                  {allAreas.map((a) => (
                    <li key={a.id}>
                      <Link href={a.href} aria-current={current(a.href)} onClick={() => setAreasOpen(false)}>
                        <span className="mega-name">{a.name}</span>
                        <span className="mega-sum">{a.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/areas" className="mega-all" onClick={() => setAreasOpen(false)}>
                  Ver todas as áreas
                </Link>
              </div>
            </li>
            {mainNav
              .filter((n) => n.href !== "/sobre")
              .map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={current(n.href)}>
                    {n.label}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        <Link href={quoteHref()} className="btn btn-primary btn-sm header-cta">
          Pedir orçamento
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls={mobileId}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
          <span>{menuOpen ? "Fechar" : "Menu"}</span>
        </button>
      </div>

      <nav id={mobileId} className="nav-mobile" aria-label="Principal (móvel)" hidden={!menuOpen}>
        <ul>
          <li>
            <Link href="/" aria-current={current("/")} onClick={() => setMenuOpen(false)}>
              Início
            </Link>
          </li>
          <li>
            <Link href="/sobre" aria-current={current("/sobre")} onClick={() => setMenuOpen(false)}>
              Sobre
            </Link>
          </li>
          {allAreas.map((a) => (
            <li key={a.id}>
              <Link href={a.href} aria-current={current(a.href)} onClick={() => setMenuOpen(false)}>
                {a.name}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/portfolio" aria-current={current("/portfolio")} onClick={() => setMenuOpen(false)}>
              Portefólio
            </Link>
          </li>
          <li>
            <Link href="/contactos" aria-current={current("/contactos")} onClick={() => setMenuOpen(false)}>
              Contactos
            </Link>
          </li>
        </ul>
        <Link href={quoteHref()} className="btn btn-primary" onClick={() => setMenuOpen(false)}>
          Pedir orçamento
        </Link>
      </nav>
    </header>
  );
}
