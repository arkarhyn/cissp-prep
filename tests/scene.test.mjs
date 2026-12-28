// node --test tests/   Click-through scenes: the clicks, the comeback in the Five, and nothing else changing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { World } from "./world.mjs";
import { loadScript, KEY } from "./sheet.mjs";

const at = (d, h = 9) => new Date(2026, 11, d, h).getTime();
let n = 0;
const ev = (k, i, extra) => Object.assign({ id: "scenetest" + String(++n).padStart(5, "0"), at: at(1) + n * 1000, k, i }, extra);
const peek = new World().launch(), DIAG = peek.run("DIAG.map(q => q.id)"), CHK = peek.run("CHECK.map(q => q.id)"), OBJS = peek.run("OBJS.map(o => o.id)"), CARDS = peek.run("CARDS.map(c => c.id)");
const SCENE = peek.run("SCENES[0]"), IDS = SCENE.spots.map(p => p.id);
const base = [ev("ans", DIAG[0], { ok: 1, cf: 2, t: "0" })];
const world = (events, o = {}) => new World({ now: at(28), events, ...o });
const spots = w => w.app.querySelectorAll("[data-spot]").map(e => e.dataset.spot);
const tap = (w, id) => w.click(`[data-spot="${id}"]`);
const solve = (w, id, right = true) => tap(w, id).click("#show").click(`.opt[data-ix="${right ? 0 : 1}"]`);
const HASH = "#scene/laptop";

test("scene: opens with the four starting spots, and an answer brings up its own", () => {
  const w = world(base).launch(HASH);
  assert.deepEqual(spots(w).sort(), [...SCENE.start].sort());
  solve(w, "laptop-nurse");
  assert.deepEqual(spots(w).filter(x => !SCENE.start.includes(x)).sort(), ["laptop-car", "laptop-course"]);
  assert.match(w.text(), /Correct/);
});
test("scene: the question stands alone first, and unopened spots are not in the page", () => {
  const w = world(base).launch(HASH); tap(w, "laptop-desk");
  assert.ok(w.has("#show") && !w.has(".opt")); assert.ok(!w.text().includes(SCENE.spots.find(p => p.id === "laptop-desk").c[0]));
  for (const p of SCENE.spots.filter(p => !SCENE.start.includes(p.id))) assert.ok(!w.text().includes(p.name), p.id);
});
test("scene: feedback ranks the option picked, or the closest rival when right or unknown", () => {
  const p = SCENE.spots.find(p => p.id === "laptop-device"), says = (w, ix) => w.text().includes(p.no[ix - 1]);
  for (const pick of [0, 1, 2, 3, null]) {
    const w = world(base).launch(HASH); tap(w, p.id).click("#show"); assert.match(w.text(), /Pick the best/); assert.ok(![1, 2, 3].some(ix => says(w, ix)));
    w.click(pick === null ? "#dk" : `.opt[data-ix="${pick}"]`);
    assert.match(w.text(), pick ? /Why your pick ranks lower/ : /Why the closest rival ranks lower/);
    const at = [1, 2, 3].map(ix => w.text().indexOf(p.no[ix - 1])); assert.ok(at.every(i => i >= 0));
    assert.equal(at.indexOf(Math.min(...at)) + 1, pick || 1);
  }
});
test("scene: every order reaches every spot", () => {
  for (let r = 0; r < 25; r++) {
    const w = world(base).launch(HASH), done = new Set();
    for (;;) { const next = spots(w).filter(x => !done.has(x)); if (!next.length) break; const id = next[Math.floor(Math.random() * next.length)]; solve(w, id, Math.random() < 0.7); done.add(id); }
    assert.equal(done.size, IDS.length);
  }
});
test("scene: a reload picks up where it was, and an answered spot cannot be answered twice", () => {
  const w = world(base).launch(HASH); solve(w, "laptop-device"); solve(w, "laptop-key", false); const shown = spots(w), len = w.events.length;
  w.launch(HASH); assert.deepEqual(spots(w), shown);
  tap(w, "laptop-key"); assert.ok(!w.has(".opt") && !w.has("#show")); assert.match(w.text(), /dual control/); assert.equal(w.events.length, len);
});
test("scene: links join only the right pairs, once, either way round", () => {
  const all = IDS.map(i => ev("scn", i, { ok: 1 })), pairs = new Map(SCENE.links.flatMap(l => [[l.a + l.b, l.id], [l.b + l.a, l.id]]));
  for (const a of IDS) for (const b of IDS) {
    if (a === b) continue;
    const w = world([...base, ...all]).launch(HASH); tap(w, a).click("#join"); tap(w, b);
    const made = w.events.filter(e => e.k === "scn").slice(all.length).map(e => e.i);
    assert.deepEqual(made, pairs.has(a + b) ? [pairs.get(a + b)] : []);
    if (!made.length) assert.match(w.text(), /No link between those two/);
  }
});
test("scene: a miss comes back in the Five on the card schedule, a right answer never does", () => {
  const w = world(base).launch(HASH); solve(w, "laptop-device", false); solve(w, "laptop-nurse");
  const due = () => w.run("cardItems().filter(c => c.kind === 'scn').map(c => c.id)");
  assert.deepEqual(due(), []); // not the same day
  w.now = at(29); w.launch(); assert.deepEqual(due(), ["laptop-device"]); assert.ok(w.run("FIVE.list.some(x => x.id === 'laptop-device')"));
  while (w.item().id !== "laptop-device") w.answer().click("#next");
  assert.match(w.text(), /From the stolen laptop/); w.answer(true);
  assert.deepEqual(w.events.at(-1).k, "scn"); assert.equal(w.run("S.card['laptop-device'].due"), "2027-01-01");
  assert.deepEqual(due(), []); w.now = new Date(2027, 0, 1, 9).getTime(); w.launch(); assert.deepEqual(due(), ["laptop-device"]);
});
test("scene: answers and links change no placement, state, miss list, card, chapter or finished day", () => {
  const log = [...DIAG.slice(0, 90).map((id, i) => ev("ans", id, { ok: i % 4 ? 1 : 0, cf: i % 3, t: "0" })), ...CHK.slice(0, 60).map((id, i) => ev("ans", id, { ok: i % 7 ? 1 : 0, cf: 2, t: "0" })),
    ...OBJS.map((id, i) => ev("rate", id, { v: i % 4 })), ...OBJS.slice(0, 20).map(id => ev("st", id, { v: 1 })), ...CARDS.slice(0, 12).map((id, i) => ev("card", id, { ok: i % 3 ? 1 : 0 })), ev("note", "1.1", { t: "x".repeat(50) }), ev("ch", "3", { v: 1 }), ev("day", "2026-12-27")];
  const scn = [...IDS.map((id, i) => ev("scn", id, { ok: i % 2, at: at(28, 8) })), ...SCENE.links.map(l => ev("scn", l.id, { ok: 1, at: at(28, 8) }))];
  const look = w => w.run(`({ place: OBJS.map(o => place(o.id)), states: OBJS.map(o => objStates(o.id)), queue: queue().map(x => x.o.id), listen: listenOrder().map(c => c.n), miss: S.miss, seen: S.seen, ans: S.ans, att: S.att, note: S.note, day: S.day,
    base: baselineStatus(), card: Object.fromEntries(Object.entries(S.card).filter(([k]) => !SPOT[k])) })`);
  assert.deepEqual(look(world([...log, ...scn]).launch("#map")), look(world(log).launch("#map")));
});
test("scene: answers reach the Sheet and another device with the script as deployed", async () => {
  const s = loadScript(), store = { "cissp.sync.v1": { url: "x", key: KEY } };
  const a = world(base, { server: s, store }).launch(HASH); await a.wait(); solve(a, "laptop-device", false); solve(a, "laptop-nurse"); solve(a, "laptop-desk"); solve(a, "laptop-team");
  tap(a, "laptop-nurse").click("#join"); tap(a, "laptop-team"); await a.wait("flush()");
  assert.equal(a.run("pending().length"), 0); assert.equal(a.run("REFUSED.size"), 0);
  const b = world([], { server: s, store }).launch(HASH); await b.wait();
  assert.deepEqual(b.run("S.scn"), a.run("S.scn")); assert.deepEqual(b.run("S.link"), { "laptop-link-3": true });
});
test("scene: offered on Today, after the Five and on its objectives, not first", () => {
  const w = world(base).launch(); assert.equal(w.view(), "five"); w.finish(); assert.ok(w.has("#sceneBox"));
  w.go("#home"); assert.ok(w.has("#sceneBox")); w.go("#obj/2.6"); assert.match(w.text(), /See it in a scene/); w.go("#obj/4.1"); assert.doesNotMatch(w.text(), /See it in a scene/);
  assert.ok(!world([]).launch().has("#sceneBox"));
});
test("scene: a bar offers the first link once both its ends are answered, and links from there", () => {
  const w = world(base).launch(HASH); solve(w, "laptop-nurse"); assert.ok(!w.has("#pair") && !/Links found/.test(w.text()));
  solve(w, "laptop-desk"); assert.ok(!w.has("#pair")); solve(w, "laptop-team");
  assert.match(w.text(), /Two of your answers connect/); assert.match(w.text(), /Links found: 0 of 4/); assert.ok(w.text().includes(SCENE.links[2].hint));
  w.click("#pair"); tap(w, "laptop-nurse"); tap(w, "laptop-desk"); assert.match(w.text(), /No link between those two/); assert.ok(w.has("#pair"));
  w.click("#pair").click("#nojoin"); assert.ok(w.has("#pair"));
  w.click("#pair"); tap(w, "laptop-device"); assert.match(w.text(), /Open that one first/); tap(w, "laptop-team"); tap(w, "laptop-nurse");
  assert.deepEqual(w.run("S.link"), { "laptop-link-3": true }); assert.match(w.text(), /Links found: 1 of 4/); assert.ok(!w.has("#pair"));
});
test("scene: with every spot answered, Today says how many links are left, and none once all are found", () => {
  const all = IDS.map(i => ev("scn", i, { ok: 1 })), links = SCENE.links.map(l => ev("scn", l.id, { ok: 1 }));
  assert.match(world([...base, ...all]).launch("#home").go("#home").text(), /4 links between them still to find/);
  assert.match(world([...base, ...all, ...links.slice(1)]).launch("#home").go("#home").text(), /1 link between them/);
  assert.ok(!world([...base, ...all, ...links]).launch(HASH).has(".linkbar"));
});
