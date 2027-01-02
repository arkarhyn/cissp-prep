// node --test tests/   The Five, the card schedule, mistake tags and sync, played through the real page scripts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { World } from "./world.mjs";
import { loadScript, KEY } from "./sheet.mjs";

const at = (d, h = 9, m = 0) => new Date(2026, 11, d, h, m).getTime(); // December 2026, local time
let n = 0;
const ev = (k, i, extra) => Object.assign({ id: "fivetest" + String(++n).padStart(5, "0"), at: at(1) + n * 1000, k, i }, extra);
const ans = (i, ok, cf, extra) => ev("ans", i, Object.assign({ ok, cf, t: ok ? "0" : "1" }, extra));
const peek = new World().launch();
const DIAG = peek.run("DIAG.map(q => q.id)"), OBJS = peek.run("OBJS.map(o => o.id)"), CARDS = peek.run("CARDS");
const MOCK = "diag-1.1-a"; // turned into a mock item where a test needs one
const allDiag = (over = {}) => DIAG.map(id => (id in over ? ans(id, ...over[id]) : ans(id, 1, 2)));
const studyAll = () => OBJS.map(id => ev("st", id, { v: 1 }));
const seenCard = (id, day, ok = 1) => ev("card", id, { ok, at: at(day) });
const roles = w => w.run("FIVE.list.map(x => x.role)").sort();
const ids = w => w.run("FIVE.list.map(x => x.id)");
const count = (w, k) => w.events.filter(e => e.k === k).length;
const world = (events, o = {}) => new World({ now: at(28), events, ...o });

/* ---------- 1 and 2: launch and mix ---------- */
test("five: launch opens it with no address and at #home; Today still opens Today", () => {
  for (const h of ["", "#home", "#five"]) {
    const w = world([ans(DIAG[0], 1, 2)]).launch(h);
    assert.equal(w.view(), "five", h); assert.equal(w.ctx.location.hash, "#five"); assert.ok(w.has(".opt") || w.has("#dk"));
    w.go("#home"); assert.equal(w.view(), "home"); assert.match(w.text(), /Today's five/);
  }
  assert.equal(world([ans(DIAG[0], 1, 2)]).launch("#settings").view(), "settings");
});
test("five: an empty log shows the baseline start, and a first pull that brings a log opens the Five", async () => {
  const w = world([]).launch(); assert.equal(w.view(), "home"); assert.match(w.text(), /Start rating/); assert.ok(!w.has("#fiveGo"));
  const s = loadScript(); s.post([ans(DIAG[0], 1, 2)]);
  const p = world([], { server: s, store: { "cissp.sync.v1": { url: "x", key: KEY } } }).launch();
  assert.equal(p.view(), "home"); await p.wait(); assert.equal(p.view(), "five");
});
test("five mix: diagnostic unfinished is 3 diagnostic in order, 1 miss, 1 card", () => {
  const w = world([ans(DIAG[0], 0, 2), ans(DIAG[1], 1, 2), ev("st", "1.6", { v: 1 })]).launch();
  assert.deepEqual(roles(w), ["card", "diag", "diag", "diag", "miss"]);
  assert.deepEqual(w.run(`FIVE.list.filter(x => x.role === "diag").map(x => x.id)`), DIAG.slice(2, 5));
});
test("five mix: diagnostic finished is 3 cards, 2 misses", () => {
  const w = world(allDiag({ [DIAG[0]]: [0, 2], [DIAG[5]]: [0, 1], [DIAG[9]]: [1, 0] })).launch();
  assert.deepEqual(roles(w), ["card", "card", "card", "miss", "miss"]);
  assert.equal(new Set(ids(w)).size, 5);
});
test("five mix: no misses is filled with cards; no eligible card is filled with misses", () => {
  assert.deepEqual(roles(world(allDiag()).launch()), Array(5).fill("card"));
  const wrong = Object.fromEntries(DIAG.map(id => [id, [0, 1]])); // every objective Weak, so no card is eligible
  assert.deepEqual(roles(world(allDiag(wrong)).launch()), Array(5).fill("miss"));
  const early = world([ans(DIAG[0], 0, 1)]).launch(); // one miss, no cards: diagnostic fills the rest
  assert.deepEqual(roles(early), ["diag", "diag", "diag", "diag", "miss"]);
});
test("five mix: with misses and cards short, questions already met in Studied objectives fill in", () => {
  const cards = CARDS.map(c => seenCard(c.id, 27)); // all answered yesterday, so none is due
  const w = world([...allDiag({ [DIAG[0]]: [0, 1] }), ev("st", "2.1", { v: 1 }), ev("st", "2.2", { v: 1 }), ev("st", "2.3", { v: 1 }), ...cards]).launch();
  assert.deepEqual(roles(w), ["fill", "fill", "fill", "fill", "miss"]);
  assert.ok(w.run(`FIVE.list.filter(x => x.role === "fill").every(x => S.st[QUESTION[x.id].obj] === 1 && S.seen[x.id])`));
});
test("five mix: nearly empty runs with what there is, nothing left opens Today", () => {
  const cards = CARDS.map(c => seenCard(c.id, 27));
  const two = world([...allDiag({ [DIAG[0]]: [0, 1], [DIAG[2]]: [0, 1] }), ...cards]).launch();
  assert.equal(two.view(), "five"); assert.equal(ids(two).length, 2);
  two.finish(); assert.match(two.text(), /2 \/ 2 right/);
  const none = world([...allDiag(), ...cards]).launch();
  assert.equal(none.view(), "home"); assert.ok(!none.has("#fiveGo"));
});
test("five mix: never a mock item, never a duplicate, over many sets", () => {
  const w = world([...allDiag({ [DIAG[0]]: [0, 1], [DIAG[7]]: [0, 1] }), ...studyAll()]).launch();
  w.run(`(QUESTION["${MOCK}"].set = "mock", 1)`); // the pool has no mock items yet, so make one: missed, met and Studied
  w.run(`(PRACTICE.splice(PRACTICE.indexOf(QUESTION["${MOCK}"]), 1), 1)`);
  for (let i = 0; i < 100; i++) {
    const l = w.run("fiveItems().map(x => x.id)");
    assert.equal(l.length, 5); assert.equal(new Set(l).size, 5); assert.ok(!l.includes(MOCK));
  }
});

/* ---------- 3 and 5: done, midnight, other devices ---------- */
test("five: finishing writes one day event, relaunch shows Today done, midnight starts a new set", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch(); w.answer(true).click("#next").answer(false).click("#next").finish(true);
  assert.match(w.text(), /Done for today/); assert.match(w.text(), /4 \/ 5 right/);
  assert.equal((w.text().match(/✓ Right/g) || []).length, 4); assert.equal((w.text().match(/✗ Missed/g) || []).length, 1);
  assert.deepEqual(w.events.filter(e => e.k === "day").map(e => e.i), ["2026-12-28"]);
  w.now = at(28, 23, 59); w.launch("#home");
  assert.equal(w.view(), "home"); assert.match(w.text(), /^ ?Today Done for today/); assert.ok(!w.has(".pri"));
  w.now = at(29, 0, 1); w.launch("#home"); assert.equal(w.view(), "five");
});
test("five more: another set, no second day event, not replaced by the done state", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch().finish(); w.click("#fiveGo");
  assert.equal(w.view(), "five"); assert.equal(w.run("FIVE.extra"), true);
  w.finish(); assert.match(w.text(), /Done for today/); assert.equal(count(w, "day"), 1);
});
test("five more: closing it part way comes back to it, one not touched yet leaves the day done", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch().finish().click("#fiveGo"); w.launch("#home"); assert.equal(w.view(), "home");
  const o = CARDS.find(c => c.ord), c = CARDS.find(c => c.c);
  for (const [id, sel] of [[o.id, '.tile[data-ix="0"]'], [o.id, '.tile[data-ix="2"]'], [c.id, "#show"]]) {
    w.launch("#home").click("#fiveGo"); w.run(`(FIVE.list[FIVE.i] = { t: "c", role: "card", id: "${id}", was: lastAt("c", "${id}") }, FIVE.st = null, fiveReady(), drawFive(), 1)`);
    w.launch("#home"); assert.equal(w.view(), "home", "untouched"); w.click("#fiveGo").click(sel);
    const st = w.run("FIVE.st"); w.launch("#home"); assert.equal(w.view(), "five", sel); assert.deepEqual(w.run("FIVE.st"), st);
    w.run("(dropFive(), 1)");
  }
});
test("five: a half-done set from an earlier date is dropped, its answers still count", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch().answer().click("#next"); const first = w.events.at(-1);
  w.now = at(29); w.launch();
  assert.equal(w.run("FIVE.day"), "2026-12-29"); assert.equal(w.run("FIVE.log.length"), 0);
  assert.ok(w.events.some(e => e.id === first.id)); assert.equal(count(w, "day"), 0);
});
test("five: a set open across midnight finishes and writes the day it started", () => {
  const w = world([ans(DIAG[0], 1, 2)], { now: at(28, 23, 58) }).launch().answer().click("#next");
  w.now = at(29, 0, 5); w.finish();
  assert.deepEqual(w.events.filter(e => e.k === "day").map(e => e.i), ["2026-12-28"]);
  w.go("#home"); assert.match(w.text(), /Today's five/); w.click("#fiveGo"); // the new day still has its own set
  assert.equal(w.run("FIVE.extra"), false); assert.equal(w.run("FIVE.day"), "2026-12-29");
});
test("five: an app left open on Today overnight starts the new day's set when it is seen again", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch().finish(); w.go("#home");
  const wake = () => w.on.visibilitychange.forEach(f => f());
  w.now = at(28, 20); wake(); assert.equal(w.view(), "home");
  w.now = at(29, 7); wake(); assert.equal(w.view(), "five"); assert.equal(w.run("FIVE.day"), "2026-12-29");
});
const synced = (events, s) => world(events, { server: s, store: { "cissp.sync.v1": { url: "x", key: KEY } } });
test("five: a pull never redraws the item in progress", async () => {
  const mine = [ans(DIAG[0], 1, 2)], s = loadScript(), w = synced(mine, s).launch(), html = w.app.innerHTML, item = w.item();
  s.post([ans(DIAG[40], 1, 2, { at: at(28, 8) }), ev("rate", "1.1", { v: 2 })]);
  w.app.querySelector(".opt") && w.click('.opt[data-ix="2"]');
  await w.wait();
  assert.ok(w.events.length > 2); assert.equal(w.app.innerHTML, html); assert.deepEqual(w.item(), item); assert.equal(w.run("FIVE.st.pick"), 2);
});
test("five: another device's day replaces an unanswered set, but not a started one", async () => {
  for (const started of [false, true]) {
    const s = loadScript(); const w = synced([ans(DIAG[0], 1, 2)], s); s.post([ev("day", "2026-12-28", { at: at(28, 8) })]); w.launch();
    if (started) w.answer();
    await w.wait();
    assert.equal(w.view(), started ? "five" : "home"); if (!started) assert.match(w.text(), /Done for today/);
    if (started) { w.click("#next").finish(); assert.equal(count(w, "day"), 1); }
  }
});
test("five: items answered on another device today are skipped", async () => {
  const s = loadScript(), w = synced([ans(DIAG[0], 1, 2)], s).launch(), l = w.run("FIVE.list");
  const gone = l.slice(1, 3), done = x => (x.t === "c" ? ev("card", x.id, { ok: 1, at: at(28, 8) }) : ans(x.id, 1, 2, { at: at(28, 8) }));
  assert.deepEqual(gone.map(x => x.t).sort(), ["c", "q"], "one card and one question");
  assert.deepEqual(s.post(gone.map(done)).rejected, []);
  await w.wait(); assert.equal(w.item().id, l[0].id);
  w.answer().click("#next"); assert.equal(w.item().id, l[3].id);
  w.finish(); for (const x of gone) assert.equal(w.events.filter(e => e.i === x.id).length, 1);
});

/* ---------- 4: the same state after a relaunch (the bot does this in a real browser too) ---------- */
test("five: relaunching keeps the state and writes nothing twice", () => {
  const w = world([ans(DIAG[0], 1, 2)], { store: { "cissp.run.v1": { keep: "me" } } }).launch();
  if (w.has(".opt")) w.click('.opt[data-ix="3"]');
  const st = w.run("FIVE.st"), html = w.app.innerHTML; w.launch("#home");
  assert.deepEqual(w.run("FIVE.st"), st); assert.match(w.app.innerHTML, /opt sel" data-ix="3"/); assert.ok(html.length > 100);
  w.answer(); const k = w.events.length; w.launch("#home");
  assert.ok(w.has("#next") && w.run("answered(FIVE.st)")); assert.equal(w.events.length, k);
  assert.deepEqual(w.get("cissp.run.v1"), { keep: "me" });
});

/* ---------- 6: what each kind of item may change ---------- */
const progress = w => w.run("[OBJS.map(o => place(o.id)), OBJS.map(o => checkState(o.id)), S.att, S.ans]");
const upTo = (w, role) => { while (w.item() && w.item().role !== role) w.answer().click("#next"); return w.item(); };
test("five: an unanswered diagnostic question counts toward placement", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch(); const x = upTo(w, "diag"); w.answer(false, 2);
  const e = w.events.find(e => e.i === x.id); assert.equal(e.v, undefined); assert.equal(w.run(`place("${x.id.split("-")[1]}").p`), "blind");
});
test("five: a card, a miss and a filler leave placement, Checked and Retained alone", () => {
  const met = [1, 2, 3].map(j => ans(`chk-2.1-0${j}`, 1, 2, { v: 1 }));
  for (const role of ["card", "miss", "fill"]) for (const right of [true, false]) {
    const cards = role === "card" ? [] : CARDS.map(c => seenCard(c.id, 27));
    const w = world([...allDiag({ [DIAG[0]]: [0, 1] }), ...met, ev("st", "2.1", { v: 1 }), ...cards]).launch(); const x = upTo(w, role), before = progress(w);
    w.answer(right, 2); assert.deepEqual(progress(w), before, role);
    const e = w.events.at(-1); assert.equal(e.i, x.id); assert.equal(e.k, role === "card" ? "card" : "ans"); if (role !== "card") assert.equal(e.v, 1);
  }
});
test("five: a miss answered right with Think so on a later day leaves the list; a missed card never joins it", () => {
  const w = world(allDiag({ [DIAG[0]]: [0, 1] })).launch(); const x = upTo(w, "miss");
  assert.ok(w.run("missList()").includes(x.id)); w.answer(true, 1); assert.ok(!w.run("missList()").includes(x.id));
  const c = world(allDiag()).launch(); upTo(c, "card"); c.answer(false); assert.deepEqual(c.run("missList()"), []);
});
test("five: a filler check item starts no check attempt", () => {
  const w = world([...allDiag(), ...[1, 2, 3, 4, 5].map(j => ans(`chk-2.1-0${j}`, 1, 2, { v: 1 })), ev("st", "2.1", { v: 1 }), ...CARDS.map(c => seenCard(c.id, 27))]).launch();
  assert.ok(ids(w).some(id => id.startsWith("chk-"))); w.finish(); assert.equal(w.run("S.open['2.1'] || S.att['2.1'] || null"), null);
});

/* ---------- 7, 8, 9: cards ---------- */
test("cards: the right option reaches every position, and tiles never start solved", () => {
  const c = CARDS.find(c => c.c), pos = [0, 0, 0, 0];
  for (const i of peek.run(`Array.from({ length: 200 }, () => cardNew(CARD["${c.id}"]).order.indexOf(0))`)) pos[i]++;
  assert.ok(pos.every(x => x >= 25), pos.join());
  // Every ordered card: a four-step one lands solved by chance 1 time in 24, so 200 starts would show it.
  const ord = CARDS.filter(c => c.ord); assert.ok(ord.some(c => c.ord.length === 4));
  for (const o of ord) assert.equal(peek.run(`Array.from({ length: 200 }, () => cardNew(CARD["${o.id}"]).order.every((x, i) => x === i)).filter(Boolean).length`), 0, o.id);
});
test("cards: options are not in the page until asked for; a wrong tap makes an ordered card a miss", () => {
  const w = world(allDiag()).launch(), c = CARDS.find(c => c.c), o = CARDS.find(c => c.ord);
  const show = id => w.run(`(FIVE.list[FIVE.i] = { t: "c", role: "card", id: "${id}", was: 0 }, FIVE.st = null, fiveReady(), drawFive(), 1)`);
  show(c.id); assert.ok(c.c.every(x => !w.text().includes(x))); assert.ok(w.has("#dk"));
  w.click("#show"); assert.ok(c.c.every(x => w.text().includes(x))); assert.ok(w.has("#dk"));
  show(o.id); w.answer(false); assert.equal(w.events.at(-1).ok, 0); assert.match(w.text(), /1 wrong tap/);
});
const due = l => new World({ now: at(28), events: l }).launch("#settings").run("S.card['card-1.6-01'].due");
test("cards: 3, 7, 16, 35, 35 days; a miss comes back the next day and restarts at 3", () => {
  const id = "card-1.6-01", l = [], day = (y, m, d) => new Date(y, m, d, 21).getTime(), key = d => peek.run(`dayKey(${d})`);
  let t = day(2026, 5, 1); const hit = ok => l.push(ev("card", id, { ok, at: t })), plus = n => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
  for (const n of [3, 7, 16, 35, 35]) { hit(1); assert.equal(due(l), key(plus(n))); t = plus(n); }
  hit(0); assert.equal(due(l), key(plus(1))); hit(1); assert.equal(due(l), key(plus(1)), "right again the same day is too early to count");
  t = plus(1); hit(1); assert.equal(due(l), key(plus(3)));
});
test("cards: never before the due date, oldest due first, then unseen; only open objectives", () => {
  const seen = [seenCard("card-1.6-01", 26), seenCard("card-7.4-01", 25), seenCard("card-4.1-01", 20), seenCard("card-1.9-01", 27, 0)];
  const w = world([...allDiag(), ...seen]).launch("#settings"), l = w.run("cardItems().map(c => c.id)");
  assert.equal(l[0], "card-4.1-01"); assert.deepEqual(l.slice(1, 3).sort(), ["card-1.9-01", "card-7.4-01"]);
  assert.ok(!l.includes("card-1.6-01")); assert.equal(l.length, 39);
  for (let i = 0; i < 20; i++) assert.ok(!w.run("fiveItems().map(x => x.id)").includes("card-1.6-01"));
  const open = world([ev("rate", "1.6", { v: 3 }), ev("rate", "7.4", { v: 2 }), ev("rate", "1.9", { v: 1 }), ev("st", "5.5", { v: 1 })]).launch("#settings").run("cardItems().map(c => c.id).sort()");
  assert.deepEqual(open, ["card-1.6-01", "card-5.5-01", "card-7.4-01"]);
});

/* ---------- 11 and 13: tags and time ---------- */
test("tags: after a wrong pick only; the last tap wins and points at the answer", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch(); upTo(w, "diag"); w.answer(true); assert.ok(!w.has("[data-tag]")); w.click("#next"); upTo(w, "diag");
  w.answer(false); const a = w.events.at(-1); assert.equal(w.app.querySelectorAll("[data-tag]").length, 4);
  w.click('[data-tag="2"]').click('[data-tag="4"]').click('[data-tag="4"]');
  const why = w.events.filter(e => e.k === "why"); assert.deepEqual(why.map(e => [e.i, e.v, e.t]), [[a.i, 2, a.id], [a.i, 4, a.id]]);
  assert.equal(w.run(`S.why["${a.id}"].v`), 4);
  w.launch(); assert.match(w.app.innerHTML, /data-tag="4" aria-pressed="true"/); assert.match(w.app.innerHTML, /data-tag="2" aria-pressed="false"/);
  w.click("#next"); upTo(w, "diag"); if (w.item()) { w.click("#dk"); assert.ok(!w.has("[data-tag]")); }
});
test("tags: a domain's diagnostic comes back to the same feedback after a reload, then goes on; retake too", () => {
  const run = { keep: "me" };
  for (const h of ["#diag/1", "#diag/1/retake"]) {
    const w = world([ans(DIAG[0], 1, 2)], { store: { "cissp.run.v1": run } }).launch(h);
    w.click('.opt[data-ix="1"]').click('[data-cf="2"]').click('[data-tag="3"]'); const n = w.events.length, text = w.text();
    w.launch(h); assert.equal(w.text(), text); assert.match(w.app.innerHTML, /data-tag="3" aria-pressed="true"/); assert.equal(w.events.length, n);
    w.click("#next"); assert.ok(w.has("[data-cf]")); w.launch(h); assert.ok(!w.has("#next"), "only the feedback screen is kept");
    assert.deepEqual(w.get("cissp.run.v1"), run);
  }
});
test("tags: every quiz kind offers them after a wrong pick and keeps the choice over a reload", () => {
  const met = ["1.1", "1.2"].flatMap(id => [...[1, 2, 3, 4, 5].map(j => ans(`chk-${id}-0${j}`, 0, 1)), ev("st", id, { v: 1 })]);
  for (const h of ["#diag/2", "#diag/2/retake", "#diag/ch1", "#check/1.3", "#check/1.3/testout", "#mixed", "#misses"]) {
    const w = world(met).launch(h); w.click('.opt[data-ix="1"]').click('[data-cf="1"]'); assert.equal(w.app.querySelectorAll("[data-tag]").length, 4, h);
    w.click('[data-tag="4"]').launch(h); assert.match(w.app.innerHTML, /data-tag="4" aria-pressed="true"/, h);
  }
});
test("five more works on the first tap after another device finished today", async () => {
  const s = loadScript(), w = synced([ans(DIAG[0], 1, 2)], s); s.post([ev("day", "2026-12-28", { at: at(28, 8) })]); w.launch();
  w.go("#home"); await w.wait(); assert.match(w.text(), /Done for today/);
  w.click("#fiveGo"); assert.equal(w.view(), "five"); assert.equal(w.run("FIVE.extra"), true);
});
test("time: every answer carries whole ms from first showing to the pick, across a relaunch and a backup", () => {
  const w = world(allDiag({ [DIAG[0]]: [0, 1], [DIAG[4]]: [0, 1] })).launch();
  while (w.run("!!FIVE")) {
    const t = w.item().t; w.now += 4000; w.launch(); w.now += 1200;
    if (t === "q") { w.click('.opt[data-ix="0"]'); w.now += 9000; w.click('[data-cf="2"]'); } else w.answer();
    assert.deepEqual(w.events.at(-1).x, { ms: 5200 }); w.click("#next");
  }
  const chk = world([]).launch("#check/1.1"); chk.click('.opt[data-ix="0"]').click('[data-cf="2"]'); assert.deepEqual(chk.events.at(-1).x, { ms: 1 });
  const back = new World({ now: w.now, events: JSON.parse(JSON.stringify({ events: w.events })).events }).launch("#settings");
  assert.deepEqual(back.run("EV.filter(e => e.x).map(e => e.x.ms)"), w.events.filter(e => e.x).map(e => e.x.ms));
  for (const h of ["#home", "#drills", "#results", "#obj/1.1", "#settings", "#five"]) assert.ok(!back.go(h).text().includes("5200"));
});
test("time: outside the Five each question is timed from its own first showing too", () => {
  for (const h of ["#diag/2", "#diag/ch1", "#check/1.1"]) {
    const w = world([]).launch(h);
    for (const ms of [3000, 4000]) { w.now += ms; w.click('.opt[data-ix="0"]'); w.now += 9000; w.click('[data-cf="2"]'); assert.deepEqual(w.events.at(-1).x, { ms }, h); w.now += 50000; w.click("#next"); }
  }
});
test("backup: Export then Import into an empty device keeps every field", async () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch().finish(false); w.go("#settings");
  w.run("(globalThis.saved = '', download = (name, text) => { saved = text; }, 1)"); w.click("#exp"); const file = w.run("saved");
  const b = world([]).launch("#settings"); b.ctx.file = file;
  await b.wait(`document.querySelector("#app").querySelector("#imp").onchange({ target: { files: [{ text: async () => file }] } })`);
  assert.deepEqual(b.events, w.events); assert.ok(b.events.some(e => e.x && e.x.ms > 0));
});

/* ---------- 12: sync ---------- */
const KNOWN = ["rate", "note", "st", "ans", "top", "cfg", "ch"];
// The first script: no api, unknown kinds dropped without a word but listed as done.
const oldScript = () => { const rows = []; return { rows, post: ev => { const done = []; for (const e of ev) { done.push(e.id); if (KNOWN.includes(e.k) && !rows.some(r => r[7] === e.id)) rows.push([e.at, e.k, e.i, e.v ?? "", e.ok ?? "", e.cf ?? "", e.t ?? "", e.id]); } return { ok: true, added: 1, skipped: 0, done }; }, get: () => ({ ok: true, rows }) }; };
const mixed = () => [ans("diag-1.1-a", 0, 2, { x: { ms: 900 } }), ev("card", "card-1.6-01", { ok: 0, x: { ms: 4200 } }), ev("why", "diag-1.1-a", { v: 4, t: "fivetest00001" }), ev("day", "2026-12-20"), ev("rate", "1.10", { v: 3 }), ev("note", "1.1", { t: "=SUM(A1) stays text" })];
test("sync: the old script never gets the new kinds, they wait without an error or a count", async () => {
  const s = oldScript(), l = mixed(), w = synced(l, s).launch("#settings"); await w.wait(); await w.wait("flush()");
  assert.deepEqual(w.sent.flat().map(e => e.k).sort(), ["ans", "note", "rate"]); assert.equal(w.run("pending().length"), 0); assert.equal(w.run("syncState"), "ok");
  w.server = loadScript(); w.launch("#settings"); await w.wait(); await w.wait("flush()");
  assert.equal(w.server.get().rows.filter(r => ["card", "why", "day"].includes(r[1])).length, 3);
  w.server = null; w.launch("#settings"); assert.equal(w.run("API"), 2, "remembered while offline");
});
test("sync: round trip through the real script into an empty device keeps k, i, v, ok, cf, t and x", async () => {
  const s = loadScript(), a = synced([ans(DIAG[0], 1, 2)], s).launch(); a.answer(false); if (a.has("[data-tag]")) a.click('[data-tag="3"]'); a.click("#next").finish(false);
  for (const e of mixed()) a.run(`(EV.push(${JSON.stringify(e)}), 1)`); await a.wait(); await a.wait("flush()"); await a.wait("flush()");
  const b = synced([], s).launch(); await b.wait();
  const pick = l => l.map(({ id, k, i, v, ok, cf, t, x }) => JSON.stringify({ id, k, i, v, ok, cf, t: t || undefined, x })).sort();
  const mine = a.run("EV"); assert.ok(["card", "why", "day", "ans"].every(k => mine.some(e => e.k === k))); assert.deepEqual(pick(b.events), pick(mine));
});
test("sync: 100 refused events at the head do not block the rest, and get one retry per launch", async () => {
  const s = loadScript(), bad = Array.from({ length: 100 }, () => ev("card", "bad item!")), good = Array.from({ length: 30 }, () => ev("rate", "1.2", { v: 1 }));
  const w = synced([...bad, ...good], s).launch("#settings"); await w.wait(); await w.wait("flush()"); await w.wait("flush()");
  assert.equal(s.get().rows.length, 30); assert.equal(w.run("syncState"), "ok"); assert.equal(w.run("pending().length"), 0); assert.equal(w.events.length, 130);
  const tries = () => w.sent.flat().filter(e => e.id === bad[0].id).length, once = tries();
  await w.wait("flush()"); assert.equal(tries(), once);
  w.launch("#settings"); await w.wait(); await w.wait("flush()"); await w.wait("flush()"); assert.equal(tries(), once + 1); assert.equal(w.run("syncState"), "ok"); assert.equal(w.events.length, 130);
});

/* ---------- Changing Sheets ---------- */
const SHEET = c => `https://script.google.com/macros/s/${c}/exec`, LINK = c => `#sync=${SHEET(c)}%7C${KEY}`, sizes = (...l) => l.map(s => s.get().rows.length);
const two = () => { const a = loadScript(), b = loadScript(), w = world([ans(DIAG[0], 1, 2), ...allDiag(), ev("day", "2026-12-20")]); w.sheets = { [SHEET("aaa")]: a, [SHEET("bbb")]: b }; return { a, b, w, all: w.events.length }; };
test("sync: a new Sheet gets the full history, by link after turning sync off and for a device that had already changed", async () => {
  const { a, b, w, all } = two(); await w.launch(LINK("aaa")).wait(); assert.deepEqual(sizes(a, b), [all, 0]);
  w.go("#settings").click("#disc"); await w.go(LINK("bbb")).wait(); assert.deepEqual(sizes(a, b), [all, all]); assert.equal(w.run("pending().length"), 0);
  const c = loadScript(), old = world(w.events, { store: { "cissp.sync.v1": { url: SHEET("ccc"), key: KEY }, "cissp.ack.v1": w.events.map(e => e.id), "cissp.api.v1": 2 } });
  old.sheets = { [SHEET("ccc")]: c }; await old.launch("#settings").wait(); assert.equal(sizes(c)[0], all);
  const sent = old.sent.length; await old.launch("#settings").wait(); assert.equal(old.sent.length, sent, "once, not at every launch");
});
test("sync: a link to a different Sheet asks first, the same Sheet does not", async () => {
  const { a, b, w, all } = two(); await w.launch(LINK("aaa")).wait();
  await w.go(LINK("bbb")).wait(); assert.deepEqual(sizes(a, b), [all, 0], "nothing sent yet"); assert.equal(w.get("cissp.sync.v1").url, SHEET("aaa"));
  assert.match(w.text(), /different Sheet/); assert.ok(!w.ctx.location.hash.includes("sync="), "the key leaves the address");
  w.click("#swNo"); assert.match(w.text(), /Sync is on/); assert.equal(w.get("cissp.sync.v1").url, SHEET("aaa"));
  await w.go(LINK("bbb")).wait(); await w.click("#swYes").wait(); assert.equal(w.get("cissp.sync.v1").url, SHEET("bbb")); assert.deepEqual(sizes(a, b), [all, all]);
  await w.go(LINK("aaa")).wait(); w.lastHash = w.ctx.location.hash; w.click("#swYes"); assert.ok(!w.has("#swNo"), "no way back is offered once the switch has begun"); await w.wait(); await w.go(LINK("bbb")).wait(); await w.click("#swYes").wait();
  await w.go(LINK("bbb")).wait(); assert.ok(!w.has("#swYes"));
});
test("sync: an answer from the old Sheet that arrives after the change does not count for the new one", async () => {
  const { a, b, w, all } = two(); w.mem.set("cissp.sync.v1", JSON.stringify({ url: SHEET("aaa"), key: KEY })); w.launch("#settings");
  await w.wait(`(flush(), connect({ url: "${SHEET("bbb")}", key: "${KEY}" }))`); assert.equal(sizes(b)[0], all); assert.equal(w.run("pending().length"), 0);
});

/* ---------- 14 and Clear ---------- */
test("today's session shows with one objective unrated, and with only one rated", () => {
  for (const l of [OBJS.slice(1), OBJS.slice(0, 1)]) assert.match(world(l.map(id => ev("rate", id, { v: 1 }))).launch().go("#home").text(), /Today's session/);
});
test("Clear this device removes the set", () => {
  const w = world([ans(DIAG[0], 1, 2)]).launch(); assert.ok(w.get("cissp.five.v1")); w.go("#settings").click("#wipe"); w.now += 600; w.click("#wipeSure");
  assert.equal(w.get("cissp.five.v1"), null); assert.equal(w.view(), "home"); assert.match(w.text(), /Start rating/);
});
test("Clear this device: a double tap clears nothing, and the question says what would be lost", async () => {
  const s = loadScript(), log = [ans(DIAG[0], 1, 2), ans(DIAG[1], 1, 2)], w = synced(log, s).launch("#settings"); await w.wait(); w.run(`(EV.push(${JSON.stringify(ans(DIAG[2], 1, 2))}), saveEv(), 1)`);
  w.click("#wipe"); w.click(w.has("#wipe") ? "#wipe" : "#wipeSure"); assert.equal((w.events || []).length, 3);
  assert.match(w.text(), /your Sheet: 1 of 3/); assert.ok(w.app.querySelector("#wipeExp").onclick);
  w.click("#wipeNo"); assert.ok(!w.has("#wipeSure")); assert.equal(w.events.length, 3);
  w.click("#wipe"); w.now += 600; w.click("#wipeSure"); assert.equal(w.events, null); assert.equal(w.get("cissp.sync.v1"), null);
  const off = world(log).launch("#settings"); off.click("#wipe"); assert.match(off.text(), /Sync is off/); assert.match(off.text(), /on this device: 2/);
});
test("Clear this device: answers saved by another open tab are counted, and a changed count asks again", async () => {
  const s = loadScript(), w = synced([ans(DIAG[0], 1, 2)], s).launch("#settings"); await w.wait();
  const other = i => w.mem.set("cissp.ev.v1", JSON.stringify([...w.events, ans(DIAG[i], 1, 2)]));
  other(1); w.click("#wipe"); assert.match(w.text(), /your Sheet: 1 of 2/);
  other(2); w.now += 600; w.click("#wipeSure"); assert.equal((w.events || []).length, 3, "nothing cleared"); assert.match(w.text(), /your Sheet: 2 of 3/);
  w.mem.set("cissp.sync.v1", JSON.stringify({ url: "y", key: KEY })); w.click("#wipeNo").click("#wipe"); assert.match(w.text(), /your Sheet: 3 of 3/, "the other tab changed Sheets");
  w.now += 600; w.click("#wipeSure"); assert.equal(w.events, null);
});
