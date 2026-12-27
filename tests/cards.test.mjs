// node --test tests/   Every card rule passes the real deck and fails on its own broken example.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkCards } from "../tools/card-rules.mjs";
import { loadApp } from "./load.mjs";

const a = loadApp([]);
const deck = a.run("CARDS"), opts = { objIds: new Set(a.run("OBJS.map(o => o.id)")), domains: a.run("DOMAINS.map(d => String(d.n))"), deep: new Set(a.run("Object.keys(DEEP)")), full: true };
const copy = () => structuredClone(deck);
const choice = d => d.findIndex(c => c.c), order = d => d.findIndex(c => c.ord);

test("cards: the real deck passes every rule", () => assert.deepEqual(checkCards(deck, opts), []));

const broken = {
  "exactly 40": [/39 cards, want 40/, d => { d.splice(d.findIndex(c => c.obj === "7.4"), 1); }],
  "at least 3 per domain": [/domain 2 has 2 cards/, d => { while (d.filter(c => c.obj[0] === "2").length > 2) d.splice(d.findIndex(c => c.obj[0] === "2"), 1); }],
  "at most 2 per objective": [/has 3 cards \(max 2\)/, d => { const c = d.filter(c => c.obj === "4.1"); d.push({ ...c[0], id: "card-4.1-03", q: "Something else?" }); }],
  "at least 5 ordered": [/4 ordered cards/, d => { while (d.filter(c => c.ord).length > 4) d.splice(order(d), 1); }],
  "none with a Deep lesson": [/has a Deep lesson/, d => { const c = d[choice(d)]; c.obj = "3.4"; c.id = "card-3.4-01"; }],
  "no duplicate question": [/duplicate question/, d => { d[choice(d)].q = d[order(d)].q.toUpperCase(); }],
  "no duplicate id": [/duplicate id/, d => { d[1].id = d[0].id; }],
  "id form": [/id must look like/, d => { d[0].id = "card-7.4"; }],
  "id matches obj": [/does not match obj/, d => { d[0].obj = "1.1"; }],
  "known objective": [/unknown objective/, d => { d[0].obj = "9.1"; }],
  "no unknown field": [/unknown field/, d => { d[0].hint = "x"; }],
  "question length": [/q needs 1 to 40/, d => { d[0].q = "word ".repeat(41); }],
  "why present": [/why needs/, d => { d[0].why = ""; }],
  "options or steps, not both": [/either c or ord/, d => { d[choice(d)].ord = ["a", "b", "c", "d"]; }],
  "four options": [/exactly 4 options/, d => { d[choice(d)].c.pop(); }],
  "four to seven steps": [/4 to 7 steps/, d => { d[order(d)].ord.length = 3; }],
  "option length": [/1 to 10 words/, d => { d[choice(d)].c[1] = "word ".repeat(11); }],
  "distinct options": [/are the same/, d => { const c = d[choice(d)].c; c[2] = c[1]; }],
  "no dashes": [/dash used/, d => { d[0].why = "One \u2014 two."; }],
  "no hyphen separators": [/dash used/, d => { d[0].why = "One - two."; }],
  "answer not in the question": [/contains its answer/, d => { const c = d[choice(d)]; c.q = `Is it ${c.c[0].toLowerCase()}?`; }],
  "step not in the question": [/contains its answer/, d => { const c = d[order(d)]; c.q = `What follows ${c.ord[0]}?`; }],
  "right option longest in at most 40%": [/is the longest in/, d => { let n = 0; for (const c of d) if (c.c && n++ < 20) c.c = ["An option plainly longer than all the others here now", "One", "Two", "Three"]; }]
};
for (const [name, [re, spoil]] of Object.entries(broken)) test("cards rule: " + name, () => {
  const d = copy(); spoil(d);
  assert.ok(checkCards(d, opts).some(([, m]) => re.test(m)), "not caught");
});
