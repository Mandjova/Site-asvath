import React from "react";
import { createRoot } from "react-dom/client";
import { MotionLangByPath } from "@/components/MotionLang";
import { MotionBoot } from "@/components/motion/MotionBoot";
import { SiteFooter } from "@/components/SiteFooter";
import HomePage from "@/app/page";
import GraficaPage from "@/app/grafica/page";
import VinilPage from "@/app/vinil/page";
import SobrePage from "@/app/sobre/page";
import AreasPage from "@/app/areas/page";
import { UnitPage } from "@/components/UnitPage";

const pages: Record<string, () => React.ReactElement> = {
  "/": () => <HomePage />, "/grafica": () => <GraficaPage />, "/vinil": () => <VinilPage />, "/sobre": () => <SobrePage />, "/areas": () => <AreasPage />,
  "/farmacia": () => <UnitPage id="farmacia" />, "/serralharia": () => <UnitPage id="serralharia" />,
  "/restaurante": () => <UnitPage id="restaurante" />, "/higienizacao": () => <UnitPage id="higienizacao" />,
};
const path = (window as any).__PATH__ ?? "/";
const Page = pages[path] ?? pages["/"]!;
createRoot(document.getElementById("root")!).render(
  <>
    <MotionBoot />
    <header className="site-header" data-theme="dark" style={{ height: "4.5rem" }}><div className="container header-row"><a className="brand" href="/">ASVATH</a></div></header>
    <main id="conteudo"><MotionLangByPath><Page /></MotionLangByPath></main>
    <SiteFooter />
  </>,
);
(window as any).__READY__ = true;
