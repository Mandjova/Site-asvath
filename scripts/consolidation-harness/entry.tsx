import React from "react";
import { createRoot } from "react-dom/client";
import { Intro } from "@/components/Intro";
import { MotionBoot } from "@/components/motion/MotionBoot";
import { MotionLangByPath } from "@/components/MotionLang";
import HomePage from "@/app/page";
createRoot(document.getElementById("root")!).render(
  <>
    <Intro />
    <MotionBoot />
    <main id="conteudo"><MotionLangByPath><HomePage /></MotionLangByPath></main>
  </>,
);
