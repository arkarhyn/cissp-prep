// node --test tests/
// Loads the real app.js, with every data file index.html names, into a stub page, then replays event logs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadApp, DAY } from "./load.mjs";

const T0 = new Date(2026, 11, 1, 9).getTime();
let n = 0;
const ev = (k, i, extra) => Object.assign({ id: "test" + String(++n).padStart(6, "0"), at: T0 + n * 1000, k, i }, extra);
const ans = (i, ok, cf, extra) => ev("ans", i, Object.assign({ ok, cf, t: ok ? "0" : "1" }, extra));
const check = (id, right, at, extra) => [1, 2, 3, 4, 5].map(j => ans(`chk-${id}-0${j}`, j <= right ? 1 : 0, 2, Object.assign({ at: at + j * 1000 }, extra)));

test("placement: rating alone is tentative, questions settle it", () => {
  const a = loadApp([ev("rate", "1.1", { v: 3 }), ev("rate", "1.2", { v: 0 })]);
  assert.deepEqual(a.run(`place("1.1")`), { p: "strong", tentative: true });
  assert.deepEqual(a.run(`place("1.2")`), { p: "weak", tentative: true });
  assert.equal(a.run(`place("1.3").p`), "untested");
});
test("placement: sure and wrong is a blind spot, guessed right is only rusty", () => {
  const a = loadApp([ans("diag-1.1-a", 0, 2), ans("diag-1.1-b", 1, 2), ans("diag-1.2-a", 1, 0), ans("diag-1.2-b", 1, 0),
    ans("diag-1.3-a", 1, 2), ans("diag-1.3-b", 1, 1), ans("diag-1.4-a", 0, 0), ans("diag-1.4-b", 0, -1)]);
  assert.equal(a.run(`place("1.1").p`), "blind");
  assert.equal(a.run(`place("1.2").p`), "rusty");
  assert.equal(a.run(`place("1.3").p`), "strong");
  assert.equal(a.run(`place("1.4").p`), "weak");
});
test("a check passes at 4 of 5, not 3", () => {
  const a = loadApp([...check("1.1", 4, T0), ...check("1.2", 3, T0)]);
  assert.equal(a.run(`checkState("1.1").checked`), true);
  assert.equal(a.run(`checkState("1.2").checked`), false);
});
test("recheck is due after 7 days, and a later pass means retained", () => {
  const now = Date.now();
  const due = loadApp(check("1.1", 5, now - 8 * DAY)), soon = loadApp(check("1.1", 5, now - 6 * DAY));
  assert.equal(due.run(`checkState("1.1").due`), true);
  assert.equal(soon.run(`checkState("1.1").due`), false);
  const kept = loadApp([...check("1.1", 5, now - 8 * DAY), ...check("1.1", 4, now - 1000 * 60)]);
  assert.equal(kept.run(`checkState("1.1").retained`), true);
  assert.equal(kept.run(`checkState("1.1").due`), false);
});
test("1.10 and 1.1 stay separate", () => {
  const a = loadApp([ev("rate", "1.10", { v: 3 }), ev("rate", "1.1", { v: 0 }), ev("st", "1.10", { v: 1 }), ...check("1.10", 5, T0)]);
  assert.equal(a.run(`S.rate["1.1"]`), 0);
  assert.equal(a.run(`S.rate["1.10"]`), 3);
  assert.equal(a.run(`S.st["1.1"]`), undefined);
  assert.equal(a.run(`checkState("1.1").checked`), false);
  assert.equal(a.run(`checkState("1.10").checked`), true);
  assert.ok(a.run(`cmpObj("1.10", "1.2")`) > 0);
});

test("drill answers never move placement or a check", () => {
  const base = [ans("diag-1.1-a", 0, 2), ans("diag-1.1-b", 1, 2), ...check("1.2", 3, T0)];
  const drilled = loadApp([...base, ans("diag-1.1-a", 1, 2, { v: 1 }), ...check("1.2", 5, T0 + DAY, { v: 1 }), ans("chk-1.3-01", 1, 2, { v: 1 })]);
  assert.equal(drilled.run(`place("1.1").p`), "blind");
  assert.equal(drilled.run(`checkState("1.2").checked`), false);
  assert.equal(drilled.run(`S.att["1.2"].length`), 1);
  assert.equal(drilled.run(`S.open["1.3"]`), undefined);
});
test("a drill answer in the middle of a check does not disturb the attempt", () => {
  const c = check("1.1", 5, T0);
  c.splice(2, 0, ans("chk-1.1-01", 0, 2, { v: 1, at: T0 + 2500 }));
  const a = loadApp(c);
  assert.equal(a.run(`S.att["1.1"].length`), 1);
  assert.equal(a.run(`checkState("1.1").checked`), true);
});
test("misses: wrong or guessed goes on; right, unguessed, on a later day clears", () => {
  const id = "diag-1.1-a", at = h => T0 + h * 36e5;
  const list = l => loadApp(l).run(`missList()`);
  assert.deepEqual(list([ans(id, 0, 2, { at: at(0) })]), [id]);
  assert.deepEqual(list([ans(id, 1, 0, { at: at(0) })]), [id], "a lucky guess counts");
  assert.deepEqual(list([ans(id, 1, 2, { at: at(0) })]), []);
  assert.deepEqual(list([ans(id, 0, 2, { at: at(0) }), ans(id, 1, 2, { at: at(2), v: 1 })]), [id], "same day does not clear");
  assert.deepEqual(list([ans(id, 0, 2, { at: at(0) }), ans(id, 1, 0, { at: at(24), v: 1 })]), [id], "a guess does not clear");
  assert.deepEqual(list([ans(id, 0, 2, { at: at(0) }), ans(id, 1, 1, { at: at(24), v: 1 })]), []);
  assert.deepEqual(list([ans(id, 0, 2, { at: at(0) }), ans(id, 1, 1, { at: at(24), v: 1 }), ans(id, 0, 1, { at: at(48), v: 1 })]), [id], "a new miss returns");
});

test("mixed set: locked below two studied objectives, then only studied and already met questions", () => {
  const met = ["1.1", "1.2", "1.3"].flatMap(id => [ans(`diag-${id}-a`, 1, 2), ans(`diag-${id}-b`, 1, 2)]);
  const one = loadApp([...met, ev("st", "1.1", { v: 1 })]);
  assert.match(one.run(`mixedLock()`), /1 of 2/);
  assert.equal(one.run(`mixedItems().length`), 0);
  const two = loadApp([...met, ev("st", "1.1", { v: 1 }), ev("st", "1.2", { v: 1 })]);
  assert.equal(two.run(`mixedLock()`), "");
  assert.deepEqual(two.run(`mixedItems().map(q => q.id).sort()`), ["diag-1.1-a", "diag-1.1-b", "diag-1.2-a", "diag-1.2-b"]);
  const many = loadApp([...met, ...["1.1", "1.2", "1.3"].flatMap(id => [...check(id, 5, T0), ev("st", id, { v: 1 })])]);
  const ids = many.run(`mixedItems().map(q => q.id)`);
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10);
  assert.equal(new Set(many.run(`mixedItems().slice(0, 3).map(q => q.obj)`)).size, 3, "objectives alternate");
});

test("a half-done check resumes; one restarted elsewhere does not", () => {
  const c = check("1.1", 5, Date.now() - 6e4);
  const saved = { dom: "k1.1", retake: true, fresh: "#check/1.1", i: 3, phase: "pick", list: c.map(e => e.i), log: [], at: Date.now() };
  const store = { "cissp.run.v1": saved };
  assert.equal(loadApp(c.slice(0, 3), store).run(`savedRun("k1.1", "#check/1.1").i`), 3);
  assert.equal(loadApp(c.slice(0, 1), store).run(`savedRun("k1.1", "#check/1.1")`), null);
  assert.equal(loadApp(c, store).run(`savedRun("k1.1", "#check/1.1")`), null);
  assert.equal(loadApp(c.slice(0, 3), { "cissp.run.v1": { ...saved, at: Date.now() - 2 * DAY } }).run(`savedRun("k1.1", "#check/1.1")`), null);
});

test("sequences: an ideal run is clean, a wrong tap is a miss on the step being asked for", () => {
  const a = loadApp([]);
  const r = a.run(`SEQS.map(q => { const r = seqNew(q, "guided"); for (let i = 0; i < r.n; i++) seqTap(r, i); return [r.done, seqSummary(r).clean, r.order.every((x, i) => x === i)]; })`);
  for (const x of r) assert.deepEqual(x, [true, true, false]);
  const m = a.run(`(() => { const r = seqNew(SEQS[0], "memory"); const out = [seqTap(r, 2), seqTap(r, 0), seqTap(r, 0)]; return { out, i: r.i, miss: r.miss, s: seqSummary(r).clean }; })()`);
  assert.deepEqual(m.out, ["miss", "ok", "none"]);
  assert.equal(m.i, 1);
  assert.equal(m.miss[0], 1);
  assert.equal(m.s, false);
});
test("sequences: Learn, then Guided until clean, then From memory", () => {
  const at = runs => loadApp([], { "cissp.seq.v1": runs }).run(`seqLevel("incident")`);
  assert.equal(at([]), "learn");
  assert.equal(at([{ id: "incident", mode: "learn", v: 2, clean: true, t: 9, at: 1 }]), "guided");
  assert.equal(at([{ id: "incident", mode: "learn", clean: true, t: 9, at: 1 }]), "learn", "a run of the old Learn does not count");
  assert.equal(at([{ id: "incident", mode: "guided", clean: false, t: 9, at: 1 }]), "guided");
  assert.equal(at([{ id: "incident", mode: "guided", clean: true, t: 9, at: 1 }]), "memory");
});
test("sequences: Learn pieces hold two to four steps and cover every length", () => {
  for (let n = 4; n <= 10; n++) {
    const p = loadApp([]).run(`seqPieces(${n})`), sizes = p.map((x, i) => (p[i + 1] ?? n) - x);
    assert.equal(p[0], 0);
    assert.ok(sizes.every(x => x >= 2 && x <= 4), n + ": " + sizes);
  }
});
test("recall: every memorise line keeps a cue and hides something", () => {
  const bad = loadApp([]).run(`Object.values(REFRESH).flatMap(r => r.memo).filter(p => { const c = memoCue(p).replace(/\\.\\.\\.$/, ""); return !c || c.length >= p.length - 3; })`);
  assert.deepEqual(bad, []);
});
