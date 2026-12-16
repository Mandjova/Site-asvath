import React from "react";
import { hydrateRoot } from "react-dom/client";
import { Intro } from "@/components/Intro";
hydrateRoot(document.getElementById("root")!, <Intro />);
