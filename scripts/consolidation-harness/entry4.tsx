import React from "react";
import { createRoot } from "react-dom/client";
import { SiteHeader } from "@/components/SiteHeader";
import { MotionBoot } from "@/components/motion/MotionBoot";
import { MotionLangByPath } from "@/components/MotionLang";
import VinilPage from "@/app/vinil/page";
(window as any).__PATH__ = "/vinil";
createRoot(document.getElementById("root")!).render(
  <>
    <SiteHeader />
    <MotionBoot />
    <main id="conteudo"><MotionLangByPath><VinilPage /></MotionLangByPath></main>
  </>,
);
