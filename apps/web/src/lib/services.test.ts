import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, catalogItemCount, formatKz, formatPrices, materials } from "./services.ts";

test("formatKz segue o formato do catálogo", () => {
  assert.equal(formatKz(5000), "5.000,00 Kz");
  assert.equal(formatKz(16950), "16.950,00 Kz");
  assert.equal(formatKz(10000), "10.000,00 Kz");
  assert.equal(formatKz(0), "0,00 Kz");
});

test("catálogo contém exatamente os quatro materiais aprovados", () => {
  assert.deepEqual(materials.map((m) => m.name), ["Lona", "Vinil", "Vinil fosco", "Vinil perfurado"]);
});

const items = catalog.flatMap((s) => s.groups.flatMap((g) => g.items));

test("catálogo completo: 39 itens (4 materiais por m² + 35 dos restantes grupos), na ordem e nas contagens do PDF", () => {
  assert.equal(materials.length + items.length, 39);
  assert.deepEqual(catalog.map((s) => [s.id, catalogItemCount(s)]), [["sublimacao", 4], ["diversos", 26], ["design", 5]]);
});

test("ids únicos e preços válidos (inteiros positivos, no máximo dois, o segundo maior que o primeiro)", () => {
  const ids = [...materials.map((m) => m.id as string), ...items.map((i) => i.id), ...catalog.flatMap((s) => s.groups.map((g) => g.id))];
  assert.equal(new Set(ids).size, ids.length);
  for (const i of items) {
    assert.ok(i.pricesKz.length >= 1 && i.pricesKz.length <= 2, i.id);
    for (const p of i.pricesKz) assert.ok(Number.isInteger(p) && p > 0, `${i.id}: ${p}`);
    if (i.pricesKz.length === 2) assert.ok(i.pricesKz[1] > i.pricesKz[0], `${i.id}: segundo valor deve ser maior`);
  }
});

test("formatPrices segue o catálogo: um valor ou 'a / b Kz'", () => {
  assert.equal(formatPrices([8000]), "8.000,00 Kz");
  assert.equal(formatPrices([2000, 6000]), "2.000,00 / 6.000,00 Kz");
  assert.equal(formatPrices([150000, 200000]), "150.000,00 / 200.000,00 Kz");
  assert.equal(formatPrices([99999]), "99.999,00 Kz");
});

test("o catálogo não contém dados bancários nem referências a eles", () => {
  const text = JSON.stringify(catalog);
  assert.ok(!/IBAN|\bNIB\b|banc[aá]ri|\d{4}\.\d{4}\.\d{4}/i.test(text));
});
