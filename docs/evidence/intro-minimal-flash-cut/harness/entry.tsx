import React from "react";
import { renderToString } from "react-dom/server";
import { Intro } from "@/components/Intro";
const html = renderToString(<Intro />);
process.stdout.write(html);
