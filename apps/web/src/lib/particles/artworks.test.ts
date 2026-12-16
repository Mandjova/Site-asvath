import test from "node:test";
import assert from "node:assert/strict";
import { artworkSvg } from "./artworks.ts";
import { PARTICLE_VARIANTS, paletteFor } from "./config.ts";
import { palettes } from "../../../../../packages/design-tokens/src/palettes.ts";

const ARITY: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
const TAGS = new Set(["svg", "path", "circle", "rect", "ellipse", "g", "line", "polyline", "polygon"]);

/** Valida os dados de um caminho SVG: comandos conhecidos, número de argumentos, flags de arco, sem lixo. */
export function pathErrors(d: string): string[] {
  const errs: string[] = [];
  const src = d.trim();
  if (!/^[Mm]/.test(src)) errs.push("o caminho não começa por M");
  const re = /([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g;
  let consumed = 0, m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    consumed += m[0].length;
    const cmd = m[1]!.toUpperCase(), body = m[2]!;
    if (body.replace(NUM, "").replace(/[\s,]/g, "") !== "") errs.push(`argumentos inválidos em ${m[1]}${body}`);
    const nums = body.match(NUM) ?? [];
    const n = ARITY[cmd]!;
    if (n === 0 ? nums.length !== 0 : nums.length === 0 || nums.length % n !== 0) errs.push(`${m[1]} com ${nums.length} argumentos (múltiplos de ${n})`);
    if (cmd === "A") for (let i = 0; i + 6 < nums.length + 0; i += 7) if (!["0", "1"].includes(nums[i + 3]!) || !["0", "1"].includes(nums[i + 4]!)) errs.push("flags de arco inválidas");
  }
  if (consumed !== src.length) errs.push("texto fora de comandos");
  return errs;
}

/** Verifica que o SVG é bem formado (tags equilibradas, atributos entre aspas) e só usa cores permitidas. */
export function svgErrors(svg: string, allowed: Set<string>): string[] {
  const errs: string[] = [];
  if (/NaN|undefined|Infinity|\[object/.test(svg)) errs.push("valor inválido (NaN/undefined/Infinity/[object])");
  const tag = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/y;
  const stack: string[] = [];
  let i = 0;
  while (i < svg.length) {
    if (svg[i] !== "<") { errs.push(`texto inesperado em ${i}`); break; }
    tag.lastIndex = i;
    const m = tag.exec(svg);
    if (!m) { errs.push(`tag malformada em ${i}: ${svg.slice(i, i + 40)}`); break; }
    const [all, close, name, attrs, self] = m as unknown as [string, string, string, string, string];
    if (!TAGS.has(name)) errs.push(`tag não permitida: ${name}`);
    if (close) { if (stack.pop() !== name) errs.push(`fecho sem abertura: ${name}`); }
    else {
      for (const a of attrs.matchAll(/([\w:-]+)="([^"]*)"/g)) {
        const [, k, v] = a as unknown as [string, string, string];
        if (k === "d") errs.push(...pathErrors(v).map((e) => `d: ${e}`));
        if ((k === "fill" || k === "stroke") && v !== "none" && !allowed.has(v)) errs.push(`cor não oficial: ${v}`);
        if (["cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "stroke-width"].includes(k) && !Number.isFinite(Number(v))) errs.push(`número inválido em ${k}="${v}"`);
      }
      if (!self) stack.push(name);
    }
    i += all.length;
  }
  if (stack.length) errs.push(`tags por fechar: ${stack.join(",")}`);
  if (!/^<svg [^>]*viewBox="0 0 400 400"/.test(svg)) errs.push("falta svg/viewBox 0 0 400 400");
  return errs;
}

test("artworkSvg cobre TODAS as variantes e cada SVG é bem formado, com caminhos válidos e só cores oficiais", () => {
  for (const v of PARTICLE_VARIANTS) {
    const pal = paletteFor(v, palettes);
    assert.equal(pal.length, 4, `${v}: paleta de 4 cores`);
    const svg = artworkSvg(v, pal);
    assert.ok(svg.length > 100, `${v}: composição não vazia`);
    assert.deepEqual(svgErrors(svg, new Set(pal)), [], v);
  }
});

test("variante sem composição lança (exaustividade em runtime)", () => {
  assert.throws(() => artworkSvg("inexistente" as never, ["#000000", "#000000", "#000000", "#000000"]), /sem composição/);
});

test("o validador detecta SVG e caminhos inválidos (teste do próprio teste)", () => {
  assert.ok(pathErrors("M10 10L20").length > 0);
  assert.ok(pathErrors("L10 10").length > 0);
  assert.ok(pathErrors("M10 10X5").length > 0);
  assert.ok(pathErrors("M10 10a5 5 0 2 1 4 4").length > 0);
  assert.deepEqual(pathErrors("M10 10h20v-5a8 8 0 0 1 8 8z"), []);
  const ok = new Set(["#000000"]);
  assert.ok(svgErrors('<svg viewBox="0 0 400 400"><circle r="NaN"/></svg>', ok).length > 0);
  assert.ok(svgErrors('<svg viewBox="0 0 400 400"><rect fill=#000/></svg>', ok).length > 0);
  assert.ok(svgErrors('<svg viewBox="0 0 400 400"><g></svg>', ok).length > 0);
  assert.ok(svgErrors('<svg viewBox="0 0 400 400"><rect fill="#123456"/></svg>', ok).length > 0);
  assert.deepEqual(svgErrors('<svg xmlns="x" viewBox="0 0 400 400" fill="none"><rect x="1" fill="#000000"/></svg>', ok), []);
});
