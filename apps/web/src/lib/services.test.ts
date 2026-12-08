import { test } from "node:test";
import assert from "node:assert/strict";
import { formatKz, materials } from "./services.ts";

test("formatKz segue o formato do catálogo", () => {
  assert.equal(formatKz(5000), "5.000,00 Kz");
  assert.equal(formatKz(16950), "16.950,00 Kz");
  assert.equal(formatKz(10000), "10.000,00 Kz");
  assert.equal(formatKz(0), "0,00 Kz");
});

test("catálogo contém exatamente os quatro materiais aprovados", () => {
  assert.deepEqual(materials.map((m) => m.name), ["Lona", "Vinil", "Vinil fosco", "Vinil perfurado"]);
});
