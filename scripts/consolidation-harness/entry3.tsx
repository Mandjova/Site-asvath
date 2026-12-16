import React from "react";
import { createRoot } from "react-dom/client";
import { SiteHeader } from "@/components/SiteHeader";
import { MotionBoot } from "@/components/motion/MotionBoot";
import { MotionLangByPath } from "@/components/MotionLang";
import GraficaPage from "@/app/grafica/page";
(window as any).__PATH__ = "/grafica";
createRoot(document.getElementById("root")!).render(
  <>
    <SiteHeader />
    <MotionBoot />
    <main id="conteudo"><MotionLangByPath><GraficaPage /></MotionLangByPath></main>
  </>,
);
