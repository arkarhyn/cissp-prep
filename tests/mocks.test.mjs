// node --test tests/   The mock exams and the readiness rules, on made-up forms (mock-fixture.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { World } from "./world.mjs";
import { loadApp } from "./load.mjs";
import { loadScript, KEY } from "./sheet.mjs";
import { checkForms, checkMockItems } from "../tools/mock-rules.mjs";

const DAY = 864e5, MIN = 6e4, NOW = new Date(2026, 11, 28, 9).getTime();
const FIX = [new vm.Script(fs.readFileSync(new URL("./mock-fixture.js", import.meta.url), "utf8"), { filename: "mock-fixture.js" })];
let n = 0;
const ev = (k, i, x) => Object.assign({ id: "mocktest" + String(++n).padStart(5, "0"), at: NOW - 200 * DAY + n * 1000, k, i }, x);
const world = (o = {}) => Object.assign(new World(o), { extra: FIX });
const start = (w, f = "full-1") => w.launch("#mock/" + f).click("#mkGo");
const tick = (w, ms) => { w.now += ms; w.run("(mockTick(), 1)"); return w; };
const long = (w, ms) => { for (let t = 0; t < ms; t += 30000) tick(w, Math.min(30000, ms - t)); return w; };
// Picks by stored place (0 is right) and goes on.
const place = (w, ix) => { const m = w.get("cissp.mock.v1"); return w.click(`.opt[data-n="${m.ord[m.a.length].indexOf(String(ix))}"]`); };
const play = (w, count, ix = 0) => { for (let i = 0; i < count; i++) place(w, typeof ix === "function" ? ix(i) : ix).click("#next"); return w; };
const close = w => { (w.on.pagehide || []).forEach(f => f()); return w; };
const saved = w => w.get("cissp.mock.v1");
const results = w => w.events.filter(e => e.k === "mock");
// A finished sitting as events. `a` is the answer string, or how many of the items are right (the rest wrong).
const sat = (f, at, a, x = {}) => {
  const size = f === "half-1" ? 60 : 125, s = ev("mockstart", f, { at, v: 1 });
  if (typeof a === "number") a = "0".repeat(a) + "1".repeat(size - a);
  return [s, ev("mock", f, { id: "mk" + s.id, at: at + 100 * MIN, x: { a, v: 1, s: s.id, b: at, m: 100, p: 0, out: 0, ...x } })];
};
const put = (size, miss) => Array.from({ length: size }, (_, i) => (miss[i] === undefined ? "0" : String(miss[i]))).join("");

/* ---------- Criteria 1 and 2: the checker's rules, each failing on its own broken example ---------- */
test("checker: a well-shaped pool passes, and each rule fails on its own broken example", () => {
  const make = () => {
    const w = world().launch(), d = JSON.parse(JSON.stringify(w.run("({ forms: FORMS, questions: Object.values(MOCKQ), domains: OUTLINE.domains })")));
    // The fixture's right option is never strictly longest or shortest: shape a quarter of each form to be longest.
    for (const f of d.forms) f.vs[1].forEach((id, i) => { if (i % 4 === 0) d.questions.find(q => q.id === id).c[0] += " and nearby"; });
    return { ...d, html: '<script src="data/forms.js"></script><script src="questions/mock-d1.js"></script>', files: ["mock-d1.js"] };
  };
  assert.deepEqual(checkForms(make()), []);
  const breaks = (what, re, change) => { const d = make(); change(d, id => d.questions.find(q => q.id === id)); const out = checkForms(d).map(x => x.join(": ")); assert.ok(out.some(m => re.test(m)), what + ": " + out.slice(0, 5).join(" | ")); };
  const [F1, F2, H] = [0, 1, 2];
  breaks("a missing form", /forms are/, d => d.forms.pop());
  breaks("pool size", /hold 309 items/, d => d.forms[H].vs[1].pop());
  breaks("domain counts", /domain 1 has 19 items, want 20/, d => d.forms[F1].vs[1].shift());
  breaks("an item in two forms", /is also in full-1/, d => { d.forms[F2].vs[1][0] = d.forms[F1].vs[1][0]; });
  breaks("an unknown item", /not in the mock pool/, d => { d.forms[F1].vs[1][0] = "mock-1.1-99"; });
  breaks("an item in no form", /is in no form/, d => d.questions.push({ ...d.questions[0], id: "mock-1.1-98" }));
  breaks("an objective missing from a full form", /full-1: objective 1\.12 has no item/, (d, q) => { for (const id of d.forms[F1].vs[1]) if (q(id).obj === "1.12") q(id).obj = "1.1"; });
  breaks("under 2 items for an objective", /objective 1\.12: has 1 mock items/, (d, q) => { let k = 0; for (const x of d.questions) if (x.obj === "1.12" && k++) x.obj = "1.1"; });
  breaks("an uneven domain", /spread of at most 3/, (d, q) => { let k = 0; for (const x of d.questions) if (x.obj === "4.1" && k++ < 3) x.obj = "4.2"; });
  breaks("minutes", /lasts 179/, d => { d.forms[F1].min = 179; });
  breaks("too little lv 2", /lv 2 in/, (d, q) => d.forms[F1].vs[1].slice(0, 40).forEach(id => { q(id).lv = 1; }));
  breaks("too few best of several", /best of several in/, (d, q) => d.forms[F1].vs[1].slice(0, 40).forEach(id => { delete q(id).best; }));
  breaks("right option too often longest", /is the longest in/, (d, q) => d.forms[H].vs[1].slice(0, 40).forEach(id => { q(id).c[0] += " and a good deal further along"; }));
  breaks("right option too seldom longest", /is the longest in/, (d, q) => d.forms[H].vs[1].forEach(id => { q(id).c[1] += " and a good deal further along"; }));
  breaks("right option too often shortest", /is the shortest in/, (d, q) => d.forms[H].vs[1].slice(0, 40).forEach(id => { q(id).c[0] = "Shelf"; }));
  breaks("forms.js not loaded", /data\/forms\.js has no script tag/, d => { d.html = d.html.replace("data/forms.js", "x"); });
  breaks("a mock file not loaded", /questions\/mock-d1\.js has no script tag/, d => { d.html = d.html.replace("mock-d1", "x"); });
  const item = { id: "mock-1.1-01", lv: 2, best: true, no: ["a", "b", "c"] };
  assert.deepEqual(checkMockItems([item]), []);
  for (const x of [{ id: "mock-1.1-a" }, { lv: 1 }, { best: "yes" }, { no: ["w ".repeat(31), "b", "c"] }]) assert.equal(checkMockItems([{ ...item, ...x }]).length, 1);
});

/* ---------- Criterion 6: held out ---------- */
test("held out: no item maker can return a mock item, also after a finished mock with misses", () => {
  const studied = [...Array(12)].map((_, i) => ev("st", "1." + (i + 1), { v: 1 }));
  const w = world({ events: [...studied, ev("ans", "diag-1.1-a", { ok: 0, cf: 1, t: "1" }), ...sat("full-1", NOW - DAY, 40), ...sat("half-1", NOW - DAY, 10),
    ev("ans", "mock-1.1-01", { ok: 0, cf: 1, t: "1" })] }).launch("#mocks"); // even a stray answer to a mock item
  const ids = w.run(`[...PRACTICE, ...DIAG, ...CHECK, ...missItems(), ...mixedItems(), ...cardItems(), ...OBJS.flatMap(o => [...checkFor(o.id), ...diagFor(o.id), ...mixedFor(o.id)]), ...BOOK_CH.flatMap(c => quizSet("ch" + c.n).all), ...DOMAINS.flatMap(d => quizSet(d.n).all), ...OBJS.flatMap(o => quizSet("k" + o.id).all)].map(q => q.id).concat(fiveItems().map(x => x.id), missList(), Object.keys(QUESTION))`);
  assert.ok(ids.length > 1000);
  assert.deepEqual(ids.filter(id => /^mock-/.test(id)), []);
  assert.equal(w.run("Object.keys(MOCKQ).length"), 310);
  // A saved quiz or set that names a mock item is not opened.
  const s = world({ events: [ev("ans", "diag-1.1-a", { ok: 1, cf: 1, t: "0" })], store: { "cissp.five.v1": { day: "2026-12-28", extra: false, i: 0, st: null, log: [], list: [{ t: "q", role: "diag", id: "mock-1.1-01", was: 0 }] }, "cissp.run.v1": { dom: "k1.1", fresh: "#check/1.1", i: 0, list: ["mock-1.1-01"], at: NOW } } }).launch();
  assert.equal(/Made-up/.test(s.text()), false);
  assert.equal(s.run(`savedRun("k1.1", "#check/1.1")`), null);
});

/* ---------- Criteria 7, 8, 9: the sitting and its clock ---------- */
test("starting writes mockstart at once; nothing is picked; Next needs a pick; the page does not name the right option", () => {
  const w = world().launch("#mock/full-1");
  for (const re of [/125 questions, 180 minutes/, /no going back/, /uses up the unseen attempt/, /fixed-length simulation, not the real adaptive exam/i]) assert.match(w.text(), re);
  w.click("#mkGo");
  assert.deepEqual(w.events.map(e => [e.k, e.i]), [["mockstart", "full-1"]]);
  assert.match(w.text(), /1 of 125/); assert.match(w.text(), /3:00:00 left/);
  assert.equal(w.has(".opt.sel"), false);
  assert.throws(() => w.click("#next"), /disabled/);
  const opts = w.app.querySelectorAll(".opt").map(o => [Object.keys(o.attrs).sort().join(), o.attrs["data-n"], o.attrs.class.trim()]);
  assert.deepEqual(opts, [0, 1, 2, 3].map(i => ["aria-pressed,class,data-n", String(i), "opt"]));
  assert.equal(/mock-|Made-up reason|rival note/.test(w.app.innerHTML), false);
  play(w, 3, 1);
  assert.match(w.text(), /4 of 125/); assert.equal(/right|wrong|correct/i.test(w.text()), false);
});
test("a whole sitting: one result with every pick in form order, no ans events, x under 1,000 characters", () => {
  const w = start(world());
  play(w, 125, i => i % 4);
  const [r] = results(w), s = w.events.find(e => e.k === "mockstart");
  assert.equal(r.x.a, "0123".repeat(32).slice(0, 125)); assert.equal(r.id, "mk" + s.id); assert.equal(r.x.s, s.id); assert.equal(r.x.v, 1);
  assert.ok(JSON.stringify(r.x).length < 1000); assert.match(r.id, /^[a-z0-9]{8,40}$/);
  assert.equal(w.events.length, 2); assert.equal(saved(w), null);
  assert.equal(w.run("location.hash"), "#mockres/" + r.id);
  w.run(`(mockEnd({ id: "${s.id}", f: "full-1", v: 1, a: "", b: 0, ms: 0, p: 0 }, false), 1)`);
  assert.equal(results(w).length, 1, "ending it again adds nothing");
});
for (const at of [1, 60, 125]) test(`closing at item ${at} brings back the item, order, pick and time, and counts one pause`, () => {
  const w = start(world()); play(w, at - 1); long(w, 10 * MIN);
  w.click('.opt[data-n="2"]'); const look = w.text().replace(/\d:\d\d:\d\d/, ""), was = saved(w);
  close(w); w.now += 3 * DAY; w.launch("#home").go("#home");
  assert.match(w.text(), new RegExp(`Full mock 1 Question ${at} of 125 · 2:50:00 on the clock, paused`));
  w.click('a[href="#mock/run"]');
  assert.equal(w.text().replace(/\d:\d\d:\d\d/, ""), look); assert.match(w.text(), /2:50:00 left/);
  assert.equal(w.has('.opt.sel[data-n="2"]'), true);
  const now = saved(w); assert.deepEqual([now.ord, now.a, now.pick, now.ms, now.p], [was.ord, was.a, 2, was.ms, 1]);
  close(w); w.now += 5000; w.launch("#mocks").click('a[href="#mock/run"]'); assert.equal(saved(w).p, 2, "from Mocks too");
  close(w); w.now += 1000; w.launch("#mock/run"); assert.equal(saved(w).p, 3, "a quick reload in place is a pause as well");
});
test("clock: runs in a hidden tab and on other pages, stops for sleep, survives 30 days", () => {
  const w = start(world()); w.ctx.document.visibilityState = "hidden"; long(w, 5 * MIN);
  assert.equal(saved(w).ms, 5 * MIN); w.ctx.document.visibilityState = "visible";
  w.go("#map"); long(w, 5 * MIN); assert.equal(saved(w).ms, 10 * MIN); assert.equal(saved(w).p, 0);
  w.go("#mock/run"); assert.equal(saved(w).p, 0, "another page of the app is not a pause");
  tick(w, 60000); assert.equal(saved(w).ms, 11 * MIN, "60 seconds is still running");
  tick(w, 60001); assert.deepEqual([saved(w).ms, saved(w).p], [11 * MIN, 1], "over 60 seconds is a pause");
  tick(w, 30 * DAY); assert.deepEqual([saved(w).ms, saved(w).p], [11 * MIN, 2]);
  play(w, 125); assert.match(w.text(), /11 of 180 minutes used · paused 2 times/);
});
test("the Five and a check done in between leave the mock alone", () => {
  const w = start(world({ events: [ev("ans", "diag-1.1-a", { ok: 1, cf: 1, t: "0" })] })); play(w, 5); const was = saved(w);
  close(w); w.now += MIN; w.launch(); assert.equal(w.view(), "five"); w.finish(); w.go("#check/1.1").click('.opt[data-ix="0"]').click('[data-cf="1"]');
  assert.deepEqual(saved(w), { ...was, off: 1 });
  w.go("#mock/run"); assert.match(w.text(), /6 of 125/); assert.equal(saved(w).a, was.a);
});
test("an answered item cannot be changed: a stale tab's tap moves on instead", () => {
  const w = start(world()), tab2 = Object.assign(world(), { extra: FIX }); play(w, 2);
  tab2.mem = w.mem; tab2.now = w.now; tab2.launch("#mock/run"); assert.equal(saved(w).p, 0, "a second tab beside a running one is not a pause");
  play(w, 1); tab2.click('.opt[data-n="0"]');
  assert.equal(saved(w).a.length, 3); assert.equal(saved(w).pick, null); assert.match(tab2.text(), /4 of 125/);
});
test("two tabs: Next saves the pick this tab shows, not the one made in the other tab", () => {
  const w = start(world()), tab2 = Object.assign(world(), { extra: FIX });
  tab2.mem = w.mem; tab2.now = w.now; tab2.launch("#mock/run");
  const ord = saved(w).ord[0]; w.click('.opt[data-n="1"]'); tab2.click('.opt[data-n="2"]');
  assert.equal(w.app.querySelectorAll(".opt.sel").map(o => o.attrs["data-n"]).join(), "1", "the first tab still shows its own pick");
  w.click("#next"); assert.equal(saved(w).a, ord[1]); assert.equal(saved(w).pick, null);
});
test("two tabs: a tab left on an ended sitting never answers for the new one", () => {
  const w = start(world()), tab2 = Object.assign(world(), { extra: FIX });
  tab2.mem = w.mem; tab2.now = w.now; tab2.launch("#mock/run"); tab2.click('.opt[data-n="2"]');
  w.click("#mkEnd"); w.now += 600; w.click("#mkSure"); start(w, "half-1");
  tab2.now = w.now; tab2.click("#next");
  assert.equal(saved(w).a, ""); assert.match(tab2.text(), /1 of 60/);
});
test("two tabs: a later write from the other tab does not erase the result, and both ending gives one", () => {
  const w = start(world()), tab2 = Object.assign(world(), { extra: FIX }); play(w, 124);
  tab2.mem = w.mem; tab2.now = w.now; tab2.launch("#mock/run"); tab2.click('.opt[data-n="1"]');
  w.click('.opt[data-n="1"]').click("#next"); assert.equal(results(w).length, 1);
  tab2.now = w.now + 2000; tab2.click("#next"); assert.match(tab2.text(), /Full mock 1: result/, "the other tab shows the result");
  tab2.run(`(addEv("st", "1.1", { v: 1 }), 1)`);
  assert.equal(results(tab2).length, 1); assert.equal(tab2.events.length, 3); assert.equal(saved(w), null);
});
test("a full browser: the sitting stays until its result is stored", () => {
  const w = world(); start(w); play(w, 124); const real = w.ctx.localStorage.setItem, before = saved(w).a;
  w.ctx.localStorage.setItem = (k, v) => { if (k === "cissp.ev.v1") throw new Error("full"); real(k, v); };
  place(w, 0).click("#next"); assert.equal(results(w).length, 0); assert.equal(saved(w).a, before, "the sitting is kept");
  close(w).launch("#mock/run"); place(w, 0).click("#next"); assert.equal(results(w).length, 1); assert.equal(saved(w), null); assert.match(w.text(), /100%/);
});
test("a full browser: the room the sitting took is used for the result", () => {
  const w = world(); start(w); play(w, 124); const real = w.ctx.localStorage.setItem;
  w.ctx.localStorage.setItem = (k, v) => { if (k === "cissp.ev.v1" && w.mem.has("cissp.mock.v1")) throw new Error("full"); real(k, v); };
  place(w, 0).click("#next"); assert.equal(results(w).length, 1); assert.equal(saved(w), null);
});
test("a form sat in another tab is no longer called unseen on an open start screen", () => {
  const w = world().launch("#mock/full-1"); assert.match(w.text(), /uses up the unseen attempt/);
  w.mem.set("cissp.ev.v1", JSON.stringify(sat("full-1", NOW - DAY, 100))); w.on.storage.forEach(f => f({ key: "cissp.ev.v1" })); assert.doesNotMatch(w.text(), /uses up the unseen attempt/);
});
test("time running out ends the mock at once, on any page", () => {
  for (const page of ["", "#map"]) {
    const w = start(world(), "half-1"); play(w, 58); w.click('.opt[data-n="0"]'); if (page) w.go(page);
    long(w, 90 * MIN - 30000); assert.ok(saved(w), "not yet"); tick(w, 29000); assert.ok(saved(w), "a second left"); tick(w, 1000);
    const [r] = results(w); assert.equal(r.x.a, "0".repeat(58) + "--"); assert.equal(r.x.out, 1); assert.equal(r.x.m, 90); assert.equal(saved(w), null);
    w.go("#mockres/" + r.id); assert.match(w.text(), /time ran out/); assert.match(w.text(), /2 without an answer, counted as wrong/); assert.match(w.text(), /96% 58 of 60 right/);
  }
});
test("End now takes two taps, and a double tap is not two; under 90% is saved but does not count", () => {
  const w = start(world()); play(w, 112); w.click("#mkEnd"); assert.match(w.text(), /13 questions without an answer/); assert.match(w.text(), /will not count toward readiness/);
  w.click("#mkSure"); assert.equal(results(w).length, 0, "too quick"); w.click("#mkBack"); assert.match(w.text(), /113 of 125/);
  w.click("#mkEnd"); w.now += 600; w.click("#mkSure"); assert.equal(results(w).length, 1);
  assert.match(w.text(), /ended early/); assert.match(w.text(), /Does not count toward readiness: fewer than 90%/);
  assert.equal(w.run(`readiness().fulls[0].s`), null); assert.equal(w.run(`readiness().doms.every(d => d.n === 0)`), true);
  assert.equal(w.run(`sittings("full-1").next`), "2027-02-26", "the form is used up like any other");
  const ok = start(world()); play(ok, 113); ok.click("#mkEnd"); ok.now += 600; ok.click("#mkSure"); assert.equal(ok.run(`readiness().fulls[0].s.counts`), true, "113 of 125 is over 90%");
});
test("Clear this device drops a paused mock", () => {
  const w = start(world()); w.go("#settings").click("#wipe"); w.now += 600; w.click("#wipeSure"); assert.equal(saved(w), null); tick(w, 2000); assert.equal(saved(w), null);
});

/* ---------- Criterion 10: every number on the result, worked out by hand ---------- */
// full-1 places: D1 0 to 19, D2 20 to 32, D3 33 to 48, D4 49 to 64, D5 65 to 80, D6 81 to 95, D7 96 to 111, D8 112 to 124.
// 1.9 sits once (place 8); 1.1 twice (0, 12); 4.1 six times (49, 52, 55...); 8.4 twice (115, 120).
const MISS = { 8: 1, 0: 2, 49: 1, 52: 3, 55: "-", 115: 1 };
test("result page: percent, domains, weakest three, time, pauses and review match the hand-worked values", () => {
  const w = world({ events: sat("full-1", NOW - DAY, put(125, MISS), { m: 141, p: 2 }) }), id = results(w)[0].id; w.launch("#mockres/" + id);
  const t = w.text();
  assert.match(t, /95% 119 of 125 right · unseen/); assert.match(t, /141 of 180 minutes used · paused 2 times/); assert.match(t, /1 without an answer/);
  const r = w.run(`(r => ({ doms: r.doms.map(d => [d.k, d.right, d.n]), weak: r.weak.map(o => [o.k, o.right, o.n]) }))(mockScore(S.mock["${id}"]))`);
  assert.deepEqual(r.doms, [["1", 18, 20], ["2", 13, 13], ["3", 16, 16], ["4", 13, 16], ["5", 16, 16], ["6", 15, 15], ["7", 16, 16], ["8", 12, 13]]);
  assert.deepEqual(r.weak, [["1.9", 0, 1], ["4.1", 3, 6], ["1.1", 1, 2]], "lowest percent, then most misses, then outline order");
  for (const s of ["D1 Risk 90% 18 of 20", "81% 13 of 16", "92% 12 of 13"]) assert.ok(t.includes(s), s);
  for (const o of ["1.9", "4.1", "1.1"]) assert.ok(w.has(`a[href="#obj/${o}"]`));
  const list = f => w.run(`(MKF.f = "${f}", mockScore(S.mock["${id}"]).items.filter(it => MKF.f === "all" || (MKF.f === "missed" ? !it.ok : "d" + it.dom === MKF.f)).map(it => it.n))`);
  assert.deepEqual(list("missed"), [1, 9, 50, 53, 56, 116]); assert.equal(list("all").length, 125); assert.equal(list("d4").length, 16);
  const rev = i => w.run(`mockReview(mockScore(S.mock["${id}"]).items[${i}])`).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  assert.match(rev(0), /Your pick: The harbour drawer.*Why it ranks lower: Made-up rival note 2 for a1\.1.*Right answer: The harbour shelf by the north door.*Made-up reason a1\.1/);
  assert.match(rev(55), /No answer.*Right answer/); assert.doesNotMatch(rev(55), /ranks lower/); assert.match(rev(1), /Your pick, and the right one/);
});
test("the review of a form is covered while the same form is being sat again", () => {
  const w = world({ events: sat("full-1", NOW - DAY, 100) }), id = results(w)[0].id; start(w); w.go("#mockres/" + id);
  assert.match(w.text(), /opens again when the mock in progress has ended/); assert.equal(w.has("#mkList"), false);
});

/* ---------- Criterion 11: readiness ---------- */
const DOMS = [1, 2, 3, 4, 5, 6, 7, 8], IDS = world().launch().run("OBJS.map(o => o.id)");
const chk = (obj, right, at, x) => [1, 2, 3, 4, 5].map(j => ev("ans", `chk-${obj}-0${j}`, { ok: j <= right ? 1 : 0, cf: 2, t: "0", at: at + j, ...x }));
const kept = k => IDS.slice(0, k).flatMap(id => [...chk(id, 5, NOW - 60 * DAY), ...chk(id, 5, NOW - 50 * DAY)]);
const ready = events => world({ events }).launch("#mocks");
const rule = (w, i) => w.run(`readiness().met[${i}]`);
const two = (a, b = a, at = NOW - 2 * DAY) => [...sat("full-1", at, a), ...sat("full-2", at, b)];
test("readiness: nothing done", () => {
  const w = ready([]); assert.deepEqual(w.run("readiness().met"), [false, false, false]);
  assert.match(w.text(), /Not ready yet: 0 of 3 rules met/); assert.match(w.text(), /not enough answers yet \(0 of 10\)/); assert.doesNotMatch(w.text(), /Ready to book/); assert.match(w.text(), /do not predict a pass/);
});
test("readiness (a): 94 of 125 meets 75%, 93 does not, and both fulls are needed", () => {
  assert.equal(rule(ready(two(94)), 0), true); assert.equal(rule(ready(two(94, 93)), 0), false); assert.equal(rule(ready(sat("full-1", NOW - DAY, 125)), 0), false);
  assert.match(ready(two(94, 93)).text(), /Full mock 2: 74% on .* unseen\. A new sitting can count from Feb 24, 2027/);
  // Exactly 75%, on a made-up form of 100 items.
  const w = ready([]); w.run(`(FORMS.forEach(f => { if (f.need === 56) f.vs[1].length = 100; }), 1)`);
  const at100 = k => w.run(`(EV = ${JSON.stringify(two(put(100, Object.fromEntries([...Array(100 - k)].map((_, i) => [i, 1])))))}, derive(), readiness().met[0])`);
  assert.equal(at100(75), true); assert.equal(at100(74), false);
});
test("readiness (a): a repeat counts from day 60, not 59, and the latest countable one decides", () => {
  const first = NOW - 100 * DAY, again = d => [...sat("full-1", first, 50), ...sat("full-1", first + d * DAY, 110), ...sat("full-2", NOW - DAY, 110)];
  const early = ready(again(59)), late = ready(again(60));
  assert.equal(rule(early, 0), false); assert.equal(early.run(`readiness().fulls[0].s.res.right`), 50);
  assert.equal(rule(late, 0), true); assert.match(late.text(), /88% on .*repeat, may flatter you/);
  const worse = ready([...sat("full-1", first, 110), ...sat("full-1", first + 61 * DAY, 60), ...sat("full-2", NOW - DAY, 110)]); assert.equal(rule(worse, 0), false, "the latest one, not the best");
  // 60 days run from when the form was last sat, not from the first time.
  assert.equal(rule(ready([...sat("full-1", NOW - 100 * DAY, 50), ...sat("full-1", NOW - 60 * DAY, 60), ...sat("full-1", NOW - 5 * DAY, 120), ...sat("full-2", NOW - DAY, 110)]), 0), false);
});
test("readiness (b): 7 of 10 meets 70%, 6 does not, 9 answers are not enough", () => {
  const objs = n => IDS.filter(id => id.startsWith(n + ".")).slice(0, 2);
  const all = skip => DOMS.filter(d => d !== skip).flatMap(d => objs(d).flatMap(id => chk(id, 5, NOW - 5 * DAY)));
  const d5 = (a, b, cut = 0) => [...chk("5.1", a, NOW - 5 * DAY), ...chk("5.2", b, NOW - 5 * DAY).slice(cut)];
  assert.equal(rule(ready([...all(5), ...d5(4, 3)]), 1), true); assert.equal(rule(ready([...all(5), ...d5(3, 3)]), 1), false);
  const nine = ready([...all(5), ...d5(5, 5, 1)]); assert.equal(rule(nine, 1), false); assert.match(nine.text(), /not enough answers yet \(9 of 10\)/);
  // Only the first answer to a check item counts, whichever way the second goes.
  assert.equal(rule(ready([...all(5), ...d5(3, 3), ...chk("5.1", 5, NOW - DAY)]), 1), false);
  assert.equal(rule(ready([...all(5), ...d5(4, 3), ...chk("5.1", 0, NOW - DAY)]), 1), true);
  // 30 days old counts, 31 does not, and a later answer to an old item does not bring it back.
  const aged = d => [...all(5), ...chk("5.1", 5, NOW - d * DAY), ...chk("5.2", 5, NOW - 5 * DAY)];
  assert.equal(rule(ready(aged(30)), 1), true); assert.equal(rule(ready(aged(31)), 1), false);
  assert.equal(ready([...aged(31), ...chk("5.1", 5, NOW - DAY)]).run("readiness().doms[4].n"), 5);
});
test("readiness (b): unseen mocks count with no answer as wrong; repeats do not; mock answers age too", () => {
  const w = ready(sat("full-1", NOW - DAY, "0".repeat(113) + "-".repeat(12)));
  assert.deepEqual(w.run("readiness().doms.map(d => [d.right, d.n])"), [[20, 20], [13, 13], [16, 16], [16, 16], [16, 16], [15, 15], [16, 16], [1, 13]]);
  assert.equal(ready([...sat("half-1", NOW - 90 * DAY, 60), ...sat("half-1", NOW - DAY, 60)]).run("readiness().doms.every(d => d.n === 0)"), true, "old unseen, new repeat");
  assert.equal(ready(sat("half-1", NOW - DAY, 60)).run("readiness().doms[0].n"), 9, "the half counts here");
});
test("readiness (c): 56 Retained, not 55; and Ready to book only with all three", () => {
  assert.equal(rule(ready(kept(55)), 2), false); assert.equal(rule(ready(kept(56)), 2), true);
  const good = put(125, Object.fromEntries([...Array(15)].map((_, i) => [i * 8, 1]))); // 110 right, the misses spread over the domains
  const w = ready([...kept(56), ...two(good)]); assert.deepEqual(w.run("readiness().met"), [true, true, true]); assert.match(w.text(), /Ready to book/);
  w.go("#home"); assert.match(w.text(), /Mock exams\s*Ready to book: all 3 rules met\./);
  for (const e of [[...kept(55), ...two(good)], [...kept(56), ...two(good, 93)], kept(56)]) assert.doesNotMatch(ready(e).text(), /Ready to book/);
});

/* ---------- Criterion 12: what to sit next ---------- */
test("suggestions: the half at 31 Studied, the fulls at 56, Start anyway before that", () => {
  const st = k => IDS.slice(0, k).map(id => ev("st", id, { v: 1 })), next = e => ready(e).run("(x => [x.f && x.f.id, x.why])(mockNext(readiness()))");
  assert.match(next(st(30))[1], /half mock comes in once 31 .* You have 30\./); assert.equal(next(st(30))[0], null);
  assert.equal(next(st(31))[0], "half-1"); assert.equal(next(st(55))[0], "half-1"); assert.equal(next(st(56))[0], "full-1");
  assert.equal(next([...st(56), ...sat("full-1", NOW - DAY, 100)])[0], "full-2");
  assert.match(next([...st(40), ...sat("half-1", NOW - DAY, 40)])[1], /full mocks come next, once 56/);
  assert.match(next([...st(62), ...two(80), ...sat("half-1", NOW - DAY, 40)])[1], /Nothing to sit right now. Full mock 1 can count again from Feb 24, 2027/);
  assert.equal(next([...st(62), ...sat("full-1", NOW - 61 * DAY, 80), ...sat("full-2", NOW - DAY, 120)])[0], "full-1");
  const w = ready(st(3)); assert.match(w.text(), /Start anyway/); w.go("#mock/full-1"); assert.match(w.text(), /You have 3\. A full mock can only be unseen once/); w.click("#mkGo"); assert.equal(w.events.filter(e => e.k === "mockstart").length, 1);
});
test("Today: one line of at most 12 words, the resume card for a paused mock, and the Five still opens first", () => {
  const w = world({ events: [ev("ans", "diag-1.1-a", { ok: 1, cf: 1, t: "0" })] }).launch(); assert.equal(w.view(), "five"); w.go("#home");
  for (const n of [0, 1, 2, 3]) assert.ok(w.run(`readyWords({ n: ${n}, ready: ${n === 3} })`).split(" ").length <= 12);
  assert.match(w.text(), /Not yet: 0 of 3 readiness rules met\./); assert.doesNotMatch(w.text(), /Pick up where/);
  start(w); close(w); w.now += DAY; w.launch(); assert.equal(w.view(), "five"); w.go("#home"); assert.match(w.text(), /Pick up where you left off Full mock 1 Question 1 of 125/);
});

/* ---------- Criterion 13: sync, backup, older app ---------- */
const S9 = { "cissp.sync.v1": { url: "https://sheet.invalid", key: KEY } };
test("sync: both kinds wait for api 2, then a second device shows the same result and readiness", async () => {
  const sheet = loadScript(); let api = 1;
  const old = { post: (e, k) => ({ ...sheet.post(e, k), api }), get: k => ({ ...sheet.get(k), api }) };
  const a = world({ store: S9, server: old, events: [ev("st", "1.1", { v: 1, at: NOW - 1000 }), ...sat("full-1", NOW - DAY, put(125, MISS), { m: 141, p: 2 })] }).launch("#mocks");
  await a.wait("flush()"); await a.wait("flush()");
  assert.deepEqual(sheet.get().rows.map(r => r[1]), ["st"], "held back until api 2");
  api = 2; await a.wait("pull()"); await a.wait("flush()");
  assert.deepEqual(sheet.get().rows.map(r => r[1]).sort(), ["mock", "mockstart", "st"]); assert.equal(a.run("pending().length"), 0);
  const b = world({ store: S9, server: old }).launch("#mocks"); await b.wait("pull()");
  const id = results(a)[0].id;
  assert.equal(b.go("#mockres/" + id).text(), a.go("#mockres/" + id).text()); assert.match(b.text(), /95% 119 of 125/);
  assert.equal(b.go("#mocks").text(), a.go("#mocks").text()); assert.deepEqual(b.run("readiness()"), a.run("readiness()"));
});
test("sync: the same form started on two devices keeps both, and only the earlier start is unseen", async () => {
  const sheet = loadScript(), one = sat("full-1", NOW - 3 * DAY, 100), other = sat("full-1", NOW - 2 * DAY, 120);
  const b = world({ store: S9, server: sheet, events: other }).launch("#mocks"); assert.equal(b.run(`sittings("full-1")[0].unseen`), true);
  const a = world({ store: S9, server: sheet, events: one }).launch("#mocks");
  for (const w of [a, b, a]) { await w.wait("flush()"); await w.wait("pull()"); }
  for (const w of [a, b]) assert.deepEqual(w.run(`sittings("full-1").map(s => [s.res.right, s.unseen, s.counts])`), [[100, true, true], [120, false, false]]);
  // A start whose result has not arrived is kept, and still uses up the unseen attempt.
  assert.equal(world({ events: [one[0], ...other] }).launch("#mocks").run(`sittings("full-1")[1].unseen`), false);
});
test("backup: export and import keep both kinds", async () => {
  const a = world({ events: sat("full-1", NOW - DAY, 100) }).launch("#settings"); let file = "";
  a.ctx.Blob = class { constructor(p) { file = p.join(""); } }; a.ctx.URL = { createObjectURL: () => "", revokeObjectURL() {} }; a.ctx.document.createElement = () => ({ click() {}, remove() {}, style: {} });
  a.click("#exp");
  const b = world().launch("#settings"); b.ctx.__f = { target: { files: [{ text: async () => file }] } };
  await b.app.querySelector("#imp").onchange(b.ctx.__f); assert.deepEqual(b.events, a.events); assert.equal(b.run(`sittings("full-1")[0].res.right`), 100);
});
test("the app as of commit 0e0134f ignores both kinds without an error", () => {
  const git = (...a) => execFileSync("git", a, { cwd: new URL("..", import.meta.url), maxBuffer: 1 << 26 });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cissp-old-"));
  try {
    const put = f => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), git("show", "0e0134f:" + f)); };
    put("index.html"); for (const [, f] of fs.readFileSync(path.join(dir, "index.html"), "utf8").matchAll(/<script src="([^"?]+)/g)) put(f);
    const base = [ev("rate", "1.1", { v: 3 }), ...chk("1.1", 5, NOW - DAY)], mock = sat("full-1", NOW - DAY, 100);
    const was = loadApp(base, {}, dir), now = loadApp([...base, ...mock], {}, dir);
    assert.equal(was.run("typeof renderMocks"), "undefined", "this is the older app");
    assert.deepEqual(now.run("[S, missList(), OBJS.map(o => place(o.id))]"), was.run("[S, missList(), OBJS.map(o => place(o.id))]"));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

/* ---------- Criterion 14: nothing else changes ---------- */
test("a finished mock leaves placement, states, misses, cards and scenes exactly as they were", () => {
  const w0 = world().launch(), spot = w0.run("SPOTS[0].id"), card = w0.run("CARDS[0].id");
  const base = [...IDS.map((id, i) => ev("rate", id, { v: i % 4 })), ...IDS.slice(0, 30).flatMap((id, i) => [ev("ans", `diag-${id}-a`, { ok: i % 2, cf: i % 3, t: "0" })]), ...kept(9), ...chk("2.1", 2, NOW - DAY), ev("st", "1.1", { v: 1 }), ev("card", card, { ok: 0 }), ev("scn", spot, { ok: 0 })];
  const look = "[OBJS.map(o => [place(o.id), objStates(o.id), checkState(o.id)]), S.miss, missList(), S.card, S.scn, S.link, S.ans, S.tries, S.att, S.day, queue().map(q => q.o.id), cardItems().length, fiveItems().length]";
  const w = world({ events: base }).launch("#mocks"), before = w.run(look);
  start(w); play(w, 125, i => (i % 3 ? 0 : 1)); assert.equal(results(w).length, 1); assert.deepEqual(w.run(look), before);
});

/* ---------- Criterion 16: versions ---------- */
// What a saved result depends on: which items a form version holds, in order, and the order of each item's options.
const pin = (ids, q) => createHash("sha256").update(JSON.stringify(ids.map(id => [id, q[id].c]))).digest("hex").slice(0, 16);
test("versions: the pin changes with a reordered form and with reordered options", () => {
  const w = world().launch(), q = w.run("MOCKQ"), ids = w.run(`FORMS[0].vs[1]`), was = pin(ids, q);
  assert.equal(pin([...ids], q), was); assert.notEqual(pin([ids[1], ids[0], ...ids.slice(2)], q), was);
  const c = q[ids[5]].c; assert.notEqual(pin(ids, { ...q, [ids[5]]: { ...q[ids[5]], c: [c[0], c[2], c[1], c[3]] } }), was);
});
test("versions: a version 1 result still draws the same after a made-up version 2", () => {
  const w = world({ events: sat("full-1", NOW - DAY, put(125, MISS)) }).launch("#mocks"), id = results(w)[0].id, was = w.go("#mockres/" + id).text();
  w.run(`(FORMS[0].vs[2] = FORMS[0].vs[1].slice().reverse(), FORMS[0].v = 2, 1)`);
  assert.equal(w.go("#mockres/" + id).text(), was);
  w.go("#mock/full-1").click("#mkGo"); assert.equal(saved(w).v, 2); play(w, 125);
  const r2 = results(w)[1]; assert.equal(r2.x.v, 2); assert.equal(w.run(`mockScore(S.mock["${r2.id}"]).items[0].obj`), "8.3");
  // A version this copy of the site has not got yet is named, not guessed at.
  const newer = world({ events: sat("full-1", NOW - DAY, 100, { v: 9 }) }).launch("#mocks"); assert.match(newer.text(), /newer version/); assert.match(newer.go("#mockres/" + results(newer)[0].id).text(), /newer version/);
});
// The shipped forms. If this fails, a published form changed: add a new version beside it, never edit the old one.
const PINS = { "full-1 v1": "e481f20761813f79", "full-2 v1": "c913620158491eef", "half-1 v1": "cd0f280afba5a3e5" };
test("versions: every shipped form matches its pin", () => {
  const w = new World().launch(), q = w.run("MOCKQ"), forms = w.run("FORMS"), got = {};
  for (const f of forms) for (const v of Object.keys(f.vs)) got[`${f.id} v${v}`] = pin(f.vs[v], q);
  assert.deepEqual(got, PINS);
});
