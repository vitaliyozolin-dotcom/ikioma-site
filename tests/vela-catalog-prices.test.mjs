import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
const catalog = JSON.parse(await readFile(new URL("../public/vela/catalog.json", import.meta.url), "utf8"));
const all = [catalog.base, ...catalog.groups.flatMap(group => group.services)];
test("all standard VELA lines have prices and a visible scope", () => {
  assert.equal(catalog.version, "2026-12-15.1");
  assert.equal(all.length, 23);
  assert.ok(all.every(row => Number.isSafeInteger(row.price) && row.price > 0 && row.description.length > 20));
  assert.equal(all.reduce((sum, row) => sum + row.price, 0), 7806000);
  assert.ok(!all.some(row => row.id === "other"));
});
test("delivery is explicitly scoped to 50 road km and two trips", () => {
  const delivery = all.find(row => row.id === "delivery");
  assert.equal(delivery.price, 85000);
  assert.match(delivery.description, /До 50 км по дороге/);
  assert.match(delivery.description, /до двух рейсов/);
});

test("heating includes three individually controlled floor zones", () => {
  const heating = all.find(row => row.id === "heating");
  assert.equal(heating.price, 290000);
  assert.match(heating.description, /в кухне-гостиной, прихожей и санузле/);
  assert.match(heating.description, /три зоны с отдельными терморегуляторами/);
});
