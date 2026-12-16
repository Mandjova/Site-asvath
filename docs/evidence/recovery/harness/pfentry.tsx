import { palettes } from "../work/ASVATH-SITE/packages/design-tokens/src/palettes";
import { paletteFor } from "@/lib/particles/config";
import type { ParticleVariant } from "@/lib/particles/config";
import { artworkSvg } from "@/lib/particles/artworks";
import { buildLayout } from "@/lib/particles/layouts";
import { layoutFromPixels, rasterizeSvg } from "@/lib/particles/imageLayout";
import { createCanvas2DRenderer } from "@/components/particles/canvas2d";
const V: ParticleVariant[] = ["grafica","vinil","higienizacao","restaurante","serralharia","farmacia","corporate"];
const BG: Record<string,string> = { grafica:"#171717", vinil:"#171717", higienizacao:"#123B4A", restaurante:"#25201C", serralharia:"#20252B", farmacia:"#123B35", corporate:"#101010" };
(window as any).rs = {};
(async () => {
  const root = document.getElementById("grid")!;
  for (const v of V) {
    const cell = document.createElement("div"); cell.style.cssText = `background:${BG[v]};position:relative;width:360px;height:360px`;
    const cv = document.createElement("canvas"); cv.style.cssText="width:360px;height:360px"; cell.appendChild(cv);
    const lb = document.createElement("span"); lb.textContent = v; lb.style.cssText="position:absolute;left:6px;top:4px;color:#888;font:11px monospace"; cell.appendChild(lb);
    root.appendChild(cell);
    const pal = paletteFor(v, palettes as any);
    const img = layoutFromPixels(await rasterizeSvg(artworkSvg(v, pal)), 192, pal, 3200, 5);
    const abs = buildLayout(v, 3200);
    const r = await createCanvas2DRenderer(cv, img, { backend:"canvas2d", palette: pal, dpr: 1 });
    r.resize(360,360); r.setRunning(true); r.setAssemble(1);
    (window as any).rs[v] = { r, img, abs };
  }
  (window as any).ready = true;
})();
