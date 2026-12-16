"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Linguagem de movimento de cada área: o Reveal escolhe a sua coreografia a partir daqui. */
export type MotionKind = "corporate" | "grafica" | "vinil" | "higienizacao" | "restaurante" | "serralharia" | "farmacia";

const MotionLangContext = createContext<MotionKind>("corporate");
export const useMotionLang = () => useContext(MotionLangContext);

export function motionKindFor(pathname: string): MotionKind {
  const seg = pathname.split("/")[1] ?? "";
  return (["grafica", "vinil", "higienizacao", "restaurante", "serralharia", "farmacia"] as const).find((k) => k === seg) ?? "corporate";
}

/** Envolve o conteúdo: cada página recebe automaticamente a coreografia da sua área. */
export function MotionLangByPath({ children }: { children: ReactNode }) {
  const kind = motionKindFor(usePathname() ?? "/");
  return (
    <MotionLangContext.Provider value={kind}>
      <div data-motion={kind} className="motion-lang">{children}</div>
    </MotionLangContext.Provider>
  );
}
