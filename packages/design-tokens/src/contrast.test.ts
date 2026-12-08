import { test } from "node:test";
import assert from "node:assert/strict";
import { contrastRatio } from "./contrast.ts";
import { palettes } from "./palettes.ts";

const { asvath: a, grafica: g } = palettes;

test("texto normal: combinações permitidas cumprem WCAG AA (4,5:1)", () => {
  const ok: Array<[string, string, string]> = [
    ["branco quente / carvão", a.brancoQuente, a.carvao],
    ["champagne / carvão", a.champagne, a.carvao],
    ["carvão / branco quente", a.carvao, a.brancoQuente],
    ["carvão / champagne (botão)", a.carvao, a.champagne],
    ["papel / tinta", g.papelNatural, g.tinta],
    ["tinta / papel", g.tinta, g.papelNatural],
    ["coral / tinta", g.coral, g.tinta],
    ["tinta / coral (botão)", g.tinta, g.coral],
    ["amarelo / tinta", g.amareloImpressao, g.tinta],
    ["tinta / amarelo", g.tinta, g.amareloImpressao],
  ];
  for (const [name, fg, bg] of ok) {
    assert.ok(contrastRatio(fg, bg) >= 4.5, `${name}: ${contrastRatio(fg, bg).toFixed(2)}`);
  }
});

test("combinações NÃO permitidas para texto normal falham AA (documentadas)", () => {
  const bad: Array<[string, string, string]> = [
    ["champagne / branco quente", a.champagne, a.brancoQuente],
    ["cinza mineral / branco quente", a.cinzaMineral, a.brancoQuente],
    ["cinza mineral / carvão", a.cinzaMineral, a.carvao],
    ["coral / papel natural", g.coral, g.papelNatural],
  ];
  for (const [name, fg, bg] of bad) {
    assert.ok(contrastRatio(fg, bg) < 4.5, name);
  }
});

test("texto grande (3:1): cinza mineral e coral sobre papel são aceitáveis", () => {
  assert.ok(contrastRatio(a.cinzaMineral, a.brancoQuente) >= 3);
  assert.ok(contrastRatio(g.coral, g.papelNatural) >= 3);
});

test("Higienização: HEX aceites e texto sobre azul oceânico cumpre AA", () => {
  const h = palettes.higienizacao;
  assert.deepEqual(Object.values(h), ["#123B4A", "#39AAA8", "#DDF1EE", "#FFFFFF"]);
  assert.ok(contrastRatio(h.brancoPuro, h.azulOceanico) >= 4.5);
  assert.ok(contrastRatio(h.verdeNevoa, h.azulOceanico) >= 4.5);
  assert.ok(contrastRatio(h.azulOceanico, h.verdeNevoa) >= 4.5);
});

test("fundos da abertura são todos escuros (sem saltos de luminância: segurança fotossensível)", async () => {
  const bg = [palettes.asvath.carvao, palettes.grafica.tinta, palettes.farmacia.verdeProfundo, palettes.serralharia.grafiteAco, palettes.higienizacao.azulOceanico, palettes.rolote.castanhoEscuro];
  const { luminance } = await import("./contrast.ts");
  for (const c of bg) assert.ok(luminance(c) < 0.06, `${c}: ${luminance(c).toFixed(3)}`);
});

test("universos D3-R1: combinações de texto e botões permitidas cumprem AA", () => {
  const f = palettes.farmacia, r = palettes.serralharia, o = palettes.rolote, h = palettes.higienizacao;
  const ok: Array<[string, string, string]> = [
    ["farmácia: branco / verde profundo", f.branco, f.verdeProfundo],
    ["farmácia: verde água / verde profundo (texto e botão)", f.verdeAgua, f.verdeProfundo],
    ["farmácia: verde profundo / verde névoa", f.verdeProfundo, f.verdeNevoa],
    ["farmácia: branco / verde profundo (botão claro)", f.branco, f.verdeProfundo],
    ["serralharia: cinza claro / grafite", r.cinzaClaro, r.grafiteAco],
    ["serralharia: cobre / grafite (texto e botão)", r.laranjaCobre, r.grafiteAco],
    ["serralharia: grafite / cinza claro", r.grafiteAco, r.cinzaClaro],
    ["rolote: creme / castanho", o.creme, o.castanhoEscuro],
    ["rolote: âmbar / castanho (texto e botão)", o.ambar, o.castanhoEscuro],
    ["rolote: castanho / creme", o.castanhoEscuro, o.creme],
    ["rolote: tomate / creme (texto e botão)", o.vermelhoTomate, o.creme],
    ["higienização: branco / azul oceânico", h.brancoPuro, h.azulOceanico],
    ["higienização: verde névoa / azul oceânico (botão)", h.verdeNevoa, h.azulOceanico],
    ["higienização: azul oceânico / verde névoa", h.azulOceanico, h.verdeNevoa],
    ["higienização: azul oceânico / branco", h.azulOceanico, h.brancoPuro],
  ];
  for (const [name, fg, bg] of ok) assert.ok(contrastRatio(fg, bg) >= 4.5, `${name}: ${contrastRatio(fg, bg).toFixed(2)}`);
});

test("universos D3-R1: combinações só decorativas ou de texto grande estão documentadas", () => {
  const f = palettes.farmacia, r = palettes.serralharia, h = palettes.higienizacao;
  assert.ok(contrastRatio(h.turquesaMineral, h.azulOceanico) < 4.5 && contrastRatio(h.turquesaMineral, h.azulOceanico) >= 3, "turquesa/azul: só texto grande");
  assert.ok(contrastRatio(r.laranjaCobre, r.cinzaClaro) < 3, "cobre/cinza claro: só decorativo");
  assert.ok(contrastRatio(f.verdeAgua, f.verdeNevoa) < 3, "verde água/névoa: só decorativo");
});
