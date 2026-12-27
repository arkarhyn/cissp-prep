// node --test tests/   The sync script, run for real against a stand-in Sheet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadScript } from "./sheet.mjs";

const AT = Date.now() - 5000;
let n = 0;
const ev = (k, i, extra) => Object.assign({ id: "sheettest" + String(++n).padStart(4, "0"), at: AT, k, i }, extra);
const row = (s, id) => s.get().rows.find(r => r[7] === id);

test("the key is required to read and to write", () => {
  const s = loadScript();
  assert.deepEqual(s.get("wrong"), { ok: false, error: "key" });
  assert.equal(s.post([ev("rate", "1.1", { v: 1 })], "wrong").error, "key");
  assert.equal(s.cells.length, 0);
});
test("known kinds round trip as before, 1.10 stays text", () => {
  const s = loadScript(), e = ev("rate", "1.10", { v: 3 }), a = ev("ans", "diag-1.1-a", { ok: 1, cf: -1, t: "0" });
  const r = s.post([e, a]);
  assert.equal(r.api, 2); assert.equal(r.added, 2); assert.deepEqual(r.rejected, []);
  assert.deepEqual(row(s, e.id), [AT, "rate", "1.10", 3, "", "", "", e.id, ""]);
  assert.deepEqual(row(s, a.id), [AT, "ans", "diag-1.1-a", "", 1, -1, "0", a.id, ""]);
});
test("kinds the script has never heard of are stored, with x", () => {
  const s = loadScript();
  const c = ev("card", "card-1.4-01", { ok: 0, x: { ms: 4200 } }), w = ev("why", "diag-1.1-a", { v: 4, t: c.id }), d = ev("day", "2026-12-28", { v: 5 }), z = ev("future", "a.b#c:d_e", { v: 120000 });
  assert.equal(s.post([c, w, d, z]).added, 4);
  assert.deepEqual(row(s, c.id), [AT, "card", "card-1.4-01", "", 0, "", "", c.id, { ms: 4200 }]);
  assert.equal(row(s, w.id)[6], c.id);
  assert.equal(row(s, d.id)[2], "2026-12-28");
  assert.equal(row(s, z.id)[3], 120000);
});
test("malformed events are refused by name and the rest still save", () => {
  const s = loadScript(), good = ev("card", "card-1.4-01");
  const bad = [ev("Card", "x"), ev("card", "=1+1"), ev("card", ""), ev("rate", "9.1"), ev("constructor!", "a"), ev("card", "a".repeat(65)), ev("card", "a", { x: { big: "y".repeat(2000) } }), ev("card", "a", { x: [1] })];
  const r = s.post([...bad, good, { id: "BAD ID", k: "rate", i: "1.1" }]);
  assert.equal(r.added, 1);
  assert.deepEqual(r.rejected, [...bad.map(e => e.id), "BAD ID"]);
  assert.deepEqual(r.done, [...bad, good].map(e => e.id), "an older copy of the site still stops resending");
  assert.equal(s.get().rows.length, 1);
});
test("text that looks like a formula stays text", () => {
  const s = loadScript(), e = ev("memo", "a", { t: "=SUM(A1)" });
  s.post([e]);
  assert.equal(row(s, e.id)[6], "=SUM(A1)");
});
test("a retry adds nothing", () => {
  const s = loadScript(), e = ev("day", "2026-12-28");
  s.post([e, e]); const r = s.post([e]);
  assert.equal(r.added, 0); assert.deepEqual(r.done, [e.id]); assert.equal(s.get().rows.length, 1);
});
test("a Sheet made by the old script gains the new column and keeps its rows", () => {
  const old = ["When", "Kind", "Item", "Val", "Ok", "Conf", "Text", "Id", "At"];
  const s = loadScript({ cols: 9, rows: 2, grid: [old, [new Date(AT), "rate", "1.1", 2, "", "", "", "oldrow0001", AT]] });
  assert.deepEqual(row(s, "oldrow0001"), [AT, "rate", "1.1", 2, "", "", "", "oldrow0001", ""]);
  assert.equal(s.cells[0][9], "X");
  const e = ev("card", "card-1.1-01", { x: { ms: 1 } });
  assert.equal(s.post([e]).added, 1);
  assert.deepEqual(row(s, e.id)[8], { ms: 1 });
});
