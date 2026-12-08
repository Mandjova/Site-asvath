"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { INTRO_SCENES, INTRO_SESSION_KEY } from "@/lib/introTimeline";
import type { IntroScene } from "@/lib/introTimeline";

/**
 * Abertura cinematográfica de 5000 ms (D13 evoluída): impacto, cinco universos visuais, assinatura.
 * - O tempo de vida pertence ao CSS (animação de 5000 ms no contentor): termina sozinha, mesmo sem JavaScript.
 * - Nunca bloqueia: pointer-events none (exceto o botão «Saltar introdução»); Escape também salta.
 * - Uma vez por sessão. O script inline do layout define html[data-intro] = "skip" | "lite" antes da pintura
 *   (movimento reduzido ou já vista → omitida; equipamento limitado ou poupança de dados → versão simplificada).
 */
const at = (id: IntroScene["id"]): CSSProperties => {
  const s = INTRO_SCENES.find((x) => x.id === id) ?? { start: 0, end: 0 };
  return { ["--start" as string]: s.start, ["--len" as string]: s.end - s.start } as CSSProperties;
};

const fragments = Array.from({ length: 14 }, (_, i) => i);

export function Intro() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "skip") {
      setGone(true);
      return;
    }
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      /* armazenamento indisponível: continuar */
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGone(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  if (gone) return null;

  return (
    <div
      className="intro"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setGone(true);
      }}
    >
      <div className="intro-stage" aria-hidden="true">
        <div className="scene s-impact" style={at("impact")}>
          <span className="beam" />
          <svg className="arch" viewBox="0 0 200 240" focusable="false">
            <path d="M20 230V90a80 80 0 0 1 160 0v140" />
            <path d="M50 230V95a50 50 0 0 1 100 0v135" />
          </svg>
          <span className="w w-clip">ASVATH</span>
        </div>

        <div className="scene s-print" style={at("print")}>
          <i className="dots" />
          <i className="reg r1" />
          <i className="reg r2" />
          <i className="reg r3" />
          <i className="reg r4" />
          <span className="w w-mis">ASVATH</span>
          <i className="inkbar" />
          <span className="swatches">
            <b />
            <b />
            <b />
            <b />
          </span>
        </div>

        <div className="scene s-care" style={at("care")}>
          <i className="ring ring1" />
          <i className="ring ring2" />
          <i className="blob" />
          <i className="pill pill1" />
          <i className="pill pill2" />
          <i className="pill pill3" />
          <span className="w">ASVATH</span>
        </div>

        <div className="scene s-metal" style={at("metal")}>
          <i className="plate p1" />
          <i className="plate p2" />
          <i className="plate p3" />
          <svg className="tech" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" focusable="false">
            <path d="M0 62H48L60 50H116L128 62H160" />
            <path d="M20 20H80L92 32H160" />
            <circle cx="48" cy="62" r="2" />
            <circle cx="128" cy="62" r="2" />
            <circle cx="80" cy="20" r="2" />
          </svg>
          <span className="w w-cut">ASVATH</span>
        </div>

        <div className="scene s-clean" style={at("clean")}>
          <svg className="wave wave1" viewBox="0 0 400 120" preserveAspectRatio="none" focusable="false">
            <path d="M0 60Q50 20 100 60T200 60T300 60T400 60V120H0Z" />
          </svg>
          <svg className="wave wave2" viewBox="0 0 400 120" preserveAspectRatio="none" focusable="false">
            <path d="M0 60Q50 100 100 60T200 60T300 60T400 60V120H0Z" />
          </svg>
          <i className="drop d1" />
          <i className="drop d2" />
          <i className="drop d3" />
          <i className="drop d4" />
          <span className="w">ASVATH</span>
        </div>

        <div className="scene s-warm" style={at("warm")}>
          <i className="sun" />
          <i className="mass m1" />
          <i className="mass m2" />
          <i className="mass m3" />
          <span className="w">ASVATH</span>
        </div>

        <div className="scene s-final" style={at("final")}>
          {fragments.map((i) => (
            <i key={i} className={`frag f${i % 7}`} style={{ ["--n" as string]: i } as CSSProperties} />
          ))}
          <span className="w w-final">ASVATH</span>
          <span className="rule" />
          <span className="tag">A World of Possibilities</span>
        </div>

        <div className="intro-lite">
          <span className="w">ASVATH</span>
          <span className="rule" />
        </div>
      </div>
      <button type="button" className="intro-skip" onClick={() => setGone(true)}>
        Saltar introdução
      </button>
    </div>
  );
}
