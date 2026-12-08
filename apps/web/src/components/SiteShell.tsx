import type { ReactNode } from "react";
import { Intro } from "./Intro";
import { MotionProvider } from "./MotionProvider";
import { PageTransitions } from "./PageTransitions";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <a className="skip-link" href="#conteudo">
        Saltar para o conteúdo
      </a>
      <Intro />
      <PageTransitions />
      <SiteHeader />
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </MotionProvider>
  );
}
