// Content checker. Run from the repo root: node tools/check.mjs [--domain N] [--full]
//   --domain N  only check questions whose objective is in domain N (for writers)
//   --full      also require every objective to have its two diagnostic items,
//               and every question file to be loaded by index.html
// Exits 1 on any error. Warnings do not fail.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { checkCards } from "./card-rules.mjs";
import { checkMockItems, checkForms, formStats } from "./mock-rules.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const args = process.argv.slice(2);
const onlyDomain = args.includes("--domain") ? args[args.indexOf("--domain") + 1] : null;
const full = args.includes("--full");

const ctx = vm.createContext({ console });
const load = rel => vm.runInContext(fs.readFileSync(path.join(root, rel), "utf8") + "\n;globalThis.OUTLINE=typeof OUTLINE!=='undefined'?OUTLINE:undefined;globalThis.QUESTIONS=typeof QUESTIONS!=='undefined'?QUESTIONS:undefined;", ctx, { filename: rel });

const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warns.push(`${where}: ${msg}`);

load("data/outline.js");
const O = ctx.OUTLINE;
const objIds = new Set(O.domains.flatMap(d => d.objectives.map(o => o.id)));
const wsum = O.domains.reduce((s, d) => s + d.weight, 0);
if (wsum !== 100) err("outline", `domain weights sum to ${wsum}, not 100`);

const qdir = path.join(root, "questions");
const files = fs.existsSync(qdir) ? fs.readdirSync(qdir).filter(f => f.endsWith(".js")).sort() : [];
const fileOf = new Map();
for (const f of files) {
  const before = ctx.QUESTIONS.length;
  try { load("questions/" + f); } catch (e) { err(f, "does not load: " + e.message); continue; }
  for (let i = before; i < ctx.QUESTIONS.length; i++) fileOf.set(ctx.QUESTIONS[i], f);
}

const words = s => String(s).trim().split(/\s+/).filter(Boolean).length;
const SETS = { diag: "diag", check: "chk", mock: "mock" };
const ID_RE = /^(diag|chk|mock)-(\d\.\d{1,2})-[a-z0-9]{1,4}$/;
const BANNED_OPT = /\b(all|none) of the above\b|^both\b|\bboth (a|b)\b/i;
const seen = new Set();
const perFile = {};

for (const q of ctx.QUESTIONS) {
  const f = fileOf.get(q) || "?";
  const where = `${f} ${q && q.id || "(no id)"}`;
  if (!q || typeof q !== "object") { err(f, "non-object entry"); continue; }
  const dom = String(q.obj || "").split(".")[0];
  if (onlyDomain && dom !== onlyDomain) continue;
  if (!ID_RE.test(q.id || "")) err(where, "id must look like diag-1.2-a / chk-1.2-01 / mock-1.2-01");
  if (seen.has(q.id)) err(where, "duplicate id");
  seen.add(q.id);
  if (!objIds.has(q.obj)) err(where, `unknown objective "${q.obj}"`);
  const m = ID_RE.exec(q.id || "");
  if (m && m[2] !== q.obj) err(where, "id objective does not match obj");
  if (!SETS[q.set]) err(where, `set must be diag, check or mock`);
  else if (m && SETS[q.set] !== m[1]) err(where, "id prefix does not match set");
  if (![1, 2].includes(q.lv)) err(where, "lv must be 1 (concept) or 2 (scenario)");
  if (typeof q.trap !== "boolean") err(where, "trap must be true or false");
  if (typeof q.q !== "string" || !q.q.trim()) err(where, "missing stem q");
  else if (words(q.q) > 70) err(where, `stem is ${words(q.q)} words (max 70)`);
  if (!Array.isArray(q.c) || q.c.length !== 4) { err(where, "c must have exactly 4 options, correct first"); continue; }
  if (q.c.some(o => typeof o !== "string" || !o.trim())) err(where, "empty option");
  if (new Set(q.c.map(o => o.trim().toLowerCase())).size !== 4) err(where, "duplicate options");
  q.c.forEach((o, i) => {
    if (BANNED_OPT.test(o)) err(where, `option ${i} uses all/none/both of the above`);
    if (words(o) > 28) err(where, `option ${i} is ${words(o)} words (max 28)`);
  });
  if (typeof q.why !== "string" || !q.why.trim()) err(where, "missing why");
  if (!Array.isArray(q.no) || q.no.length !== 3 || q.no.some(s => typeof s !== "string" || !s.trim())) err(where, "no must hold 3 explanations, one per wrong option in order");
  const all = [q.q, ...q.c, q.why, ...(q.no || [])].join(" ");
  if (/—|–/.test(all)) err(where, "em or en dash (use commas, colons, full stops)");
  if (/\s-\s/.test(all)) err(where, "hyphen used as a clause separator");
  if (/\b(option|answer|choice) [A-D]\b|\(([A-D])\)/.test(all)) err(where, "refers to an option letter; options are shuffled");
  const longest = Math.max(...q.c.slice(1).map(o => o.length));
  const pf = perFile[f] || (perFile[f] = { n: 0, longest: 0, trap: 0 });
  pf.n++; if (q.c[0].length > longest) pf.longest++; if (q.trap) pf.trap++;
}

for (const [f, s] of Object.entries(perFile)) {
  if (s.n >= 6 && s.longest / s.n > 0.4) err(f, `correct answer is the longest option in ${s.longest}/${s.n} items (max 40%)`);
}

// Diagnostic coverage: every objective needs exactly an "a" and a "b" diag item.
const diagBy = {};
for (const q of ctx.QUESTIONS) if (q && q.set === "diag") (diagBy[q.obj] = diagBy[q.obj] || []).push(q);
for (const d of O.domains) {
  if (onlyDomain && String(d.n) !== onlyDomain) continue;
  for (const o of d.objectives) {
    const list = diagBy[o.id] || [];
    const ids = list.map(q => q.id).sort().join(",");
    const want = `diag-${o.id}-a,diag-${o.id}-b`;
    if (ids !== want) (full || list.length ? err : warn)(`objective ${o.id}`, `diagnostic items are [${ids}], want [${want}]`);
    const lv = list.map(q => q.lv).sort().join("");
    if (list.length === 2 && lv !== "12") err(`objective ${o.id}`, "diagnostic pair needs one lv 1 and one lv 2");
  }
}

// Audiobook map: every chapter's objectives exist, every objective is covered,
// and every gap names a real topic of its objective (or "*" for all of it).
if (fs.existsSync(path.join(root, "data/chapters.js"))) {
  vm.runInContext(fs.readFileSync(path.join(root, "data/chapters.js"), "utf8") + "\n;globalThis.CHAPTERS=CHAPTERS;globalThis.GAPS=GAPS;", ctx, { filename: "data/chapters.js" });
  const covered = new Set();
  ctx.CHAPTERS.forEach((c, i) => {
    if (c.n !== i + 1) err(`chapter ${c.n}`, `out of order (expected ${i + 1})`);
    if (!/^\d:\d\d:\d\d$/.test(c.len || "")) err(`chapter ${c.n}`, "len must be h:mm:ss");
    if (!c.title || !Array.isArray(c.objs) || !c.objs.length) err(`chapter ${c.n}`, "needs a title and objs");
    for (const id of c.objs || []) { if (!objIds.has(id)) err(`chapter ${c.n}`, `unknown objective "${id}"`); covered.add(id); }
  });
  for (const id of objIds) if (!covered.has(id)) err("chapters", `objective ${id} is in no chapter`);
  const topicsOf = Object.fromEntries(O.domains.flatMap(d => d.objectives.map(o => [o.id, o.topics])));
  for (const [id, list] of Object.entries(ctx.GAPS)) {
    if (!objIds.has(id)) { err("GAPS", `unknown objective "${id}"`); continue; }
    for (const t of list) if (t !== "*" && !topicsOf[id].includes(t)) err(`GAPS ${id}`, `"${t}" is not one of its topics`);
  }
} else if (full) err("data/chapters.js", "missing");

// Refresher and Deep tier (data/sources.js, content/*.js).
const cdir = path.join(root, "content");
const cfiles = fs.existsSync(cdir) ? fs.readdirSync(cdir).filter(f => f.endsWith(".js")).sort() : [];
if (fs.existsSync(path.join(root, "data/sources.js"))) {
  vm.runInContext(fs.readFileSync(path.join(root, "data/sources.js"), "utf8") + "\n;globalThis.SOURCES=SOURCES;globalThis.REFRESH=REFRESH;globalThis.DEEP=DEEP;", ctx, { filename: "data/sources.js" });
  for (const f of cfiles) {
    try { vm.runInContext(fs.readFileSync(path.join(cdir, f), "utf8"), ctx, { filename: "content/" + f }); } catch (e) { err("content/" + f, "does not load: " + e.message); }
  }
  const bad = (where, s) => { const t = String(s); if (/—|–/.test(t)) err(where, "em or en dash"); if (/\s-\s/.test(t)) err(where, "hyphen used as a clause separator"); };
  const list = (where, arr, lo, hi, maxw, what) => {
    if (!Array.isArray(arr) || arr.length < lo || arr.length > hi) { err(where, `${what} needs ${lo} to ${hi} entries`); return; }
    arr.forEach((p, i) => { if (typeof p !== "string" || !p.trim()) err(where, `${what}[${i}] is empty`); else { if (words(p) > maxw) err(where, `${what}[${i}] is ${words(p)} words (max ${maxw})`); bad(where, p); } });
  };
  for (const [id, r] of Object.entries(ctx.REFRESH)) {
    const w = "REFRESH " + id;
    if (!objIds.has(id)) { err(w, "unknown objective"); continue; }
    if (onlyDomain && id.split(".")[0] !== onlyDomain) continue;
    list(w, r.key, 5, 8, 45, "key"); list(w, r.traps, 2, 3, 45, "traps"); list(w, r.memo, 3, 6, 45, "memo");
    if (typeof r.lens !== "string" || !r.lens.trim() || words(r.lens) > 60) err(w, "lens needs 1 to 2 sentences (max 60 words)"); else bad(w, r.lens);
    for (const k of r.src || []) if (!ctx.SOURCES[k]) err(w, `unknown source "${k}"`);
    if ((r.src || []).length > 3) err(w, "at most 3 sources");
  }
  for (const [id, d] of Object.entries(ctx.DEEP)) {
    const w = "DEEP " + id;
    if (!objIds.has(id)) { err(w, "unknown objective"); continue; }
    if (onlyDomain && id.split(".")[0] !== onlyDomain) continue;
    if (!Array.isArray(d) || d.length < 6 || d.length > 9) { err(w, "needs 6 to 9 slides"); continue; }
    d.forEach((sl, i) => {
      if (!sl || typeof sl.h !== "string" || !sl.h.trim()) err(w, `slide ${i + 1} has no title`); else bad(w, sl.h);
      list(w + " slide " + (i + 1), sl && sl.pts, 2, 6, 45, "pts");
      if (sl && sl.ex != null) { if (typeof sl.ex !== "string" || words(sl.ex) > 80) err(w, `slide ${i + 1} ex is over 80 words`); else bad(w, sl.ex); }
    });
  }
  if (full) {
    for (const id of objIds) {
      if (!ctx.REFRESH[id]) err("REFRESH", `objective ${id} has no refresher`);
      const n = ctx.QUESTIONS.filter(q => q && q.set === "check" && q.obj === id).length;
      if (n !== 5) err(`objective ${id}`, `has ${n} check items, want 5`);
    }
    const html2 = fs.readFileSync(path.join(root, "index.html"), "utf8");
    for (const f of cfiles) if (!html2.includes(`src="content/${f}`)) err("index.html", `content/${f} has no script tag`);
    if (!html2.includes('src="data/sources.js')) err("index.html", "data/sources.js has no script tag");
  }
} else if (full) err("data/sources.js", "missing");

// Recall cards (content/cards.js). The rules live in card-rules.mjs.
if (fs.existsSync(path.join(cdir, "cards.js"))) {
  const cards = vm.runInContext("CARDS", ctx);
  for (const [w, m] of checkCards(cards, { objIds, domains: O.domains.map(d => String(d.n)), deep: new Set(Object.keys(ctx.DEEP)), full })) err(w, m);
} else if (full) err("content/cards.js", "missing");

// Click-through scenes (content/scenes.js): card-shaped spots, fixed places, every spot reachable, real links.
if (fs.existsSync(path.join(cdir, "scenes.js"))) {
  for (const s of vm.runInContext("SCENES", ctx)) {
    const w = "SCENE " + s.id, by = new Map(s.spots.map(p => [p.id, p])), text = t => { if (typeof t !== "string" || !t.trim()) err(w, "missing text"); else if (/\u2014|\u2013|\s-\s/.test(t)) err(w, "dash used as a clause separator: " + t.slice(0, 40)); };
    if (!/^[a-z]+$/.test(s.id)) err(w, "id must be lowercase letters");
    [s.title, s.intro].forEach(text);
    if (by.size !== s.spots.length) err(w, "duplicate spot id");
    for (const [k, cols, rows] of [["at", 4, 3], ["ph", 3, 4]]) {
      if (new Set(s.spots.map(p => p[k].join())).size !== s.spots.length) err(w, `two spots share a place (${k})`);
      for (const p of s.spots) if (!(p[k][0] >= 1 && p[k][0] <= cols && p[k][1] >= 1 && p[k][1] <= rows)) err(p.id, `${k} is off the board`);
    }
    let longest = 0;
    for (const p of s.spots) {
      if (!new RegExp(`^${s.id}-[a-z]+$`).test(p.id)) err(p.id, "id must be the scene id, a hyphen and lowercase letters");
      if (!objIds.has(p.obj)) err(p.id, `unknown objective "${p.obj}"`);
      [p.name, p.q, p.why, ...p.c, ...(p.no || [])].forEach(text);
      if (!Array.isArray(p.no) || p.no.length !== 3 || p.no.some(x => words(x) > 30)) err(p.id, "no needs 3 reasons of at most 30 words, one per other option");
      if (words(p.q) > 45 || words(p.why) > 40) err(p.id, "question is at most 45 words, why at most 40");
      if (p.c.length !== 4 || new Set(p.c.map(x => x.toLowerCase())).size !== 4 || p.c.some(x => words(x) > 12)) err(p.id, "needs 4 different options of at most 12 words");
      if ((p.name + " " + p.q).toLowerCase().includes(p.c[0].toLowerCase())) err(p.id, "the name or question contains the answer");
      if (p.c[0].length > Math.max(...p.c.slice(1).map(x => x.length))) longest++;
      for (const id of p.opens) if (!by.has(id)) err(p.id, `opens unknown spot "${id}"`);
    }
    if (longest / s.spots.length > 0.4) err(w, `the right option is the longest in ${longest}/${s.spots.length} spots (max 40%)`);
    const seen = new Set(), todo = [...s.start]; while (todo.length) { const id = todo.pop(); if (seen.has(id)) continue; seen.add(id); if (by.has(id)) todo.push(...by.get(id).opens); else err(w, `starts with unknown spot "${id}"`); }
    for (const id of by.keys()) if (!seen.has(id)) err(id, "can never be reached");
    for (const l of s.links) { [l.title, l.hint, l.text].forEach(text); if (!by.has(l.a) || !by.has(l.b) || l.a === l.b) err(l.id, "needs two different spots"); if (words(l.text) > 40) err(l.id, "text is at most 40 words"); }
  }
} else if (full) err("content/scenes.js", "missing");

// Sequence drills (data/sequences.js): steps in the right order, each with a clue.
if (fs.existsSync(path.join(root, "data/sequences.js"))) {
  const seqs = vm.runInContext(fs.readFileSync(path.join(root, "data/sequences.js"), "utf8") + "\n;SEQUENCES;", ctx, { filename: "data/sequences.js" });
  const ids = new Set();
  for (const q of seqs) {
    const w = "SEQUENCES " + q.id;
    if (!/^[a-z]+$/.test(q.id || "") || ids.has(q.id)) err(w, "id must be unique lowercase letters");
    ids.add(q.id);
    if (!objIds.has(q.obj)) err(w, `unknown objective "${q.obj}"`);
    if (!ctx.SOURCES || !ctx.SOURCES[q.src]) err(w, `unknown source "${q.src}"`);
    const st = Array.isArray(q.steps) ? q.steps : [];
    if (st.length < 4 || st.length > 10) err(w, "needs 4 to 10 steps");
    if (new Set(st.map(x => String(x.s).toLowerCase())).size !== st.length) err(w, "two steps share a name");
    for (const x of st) {
      if (!x.s || words(x.s) > 6) err(w, `step "${x.s}" needs a name of 1 to 6 words`);
      if (!x.d || words(x.d) > 18) err(w, `step "${x.s}" needs a clue of 1 to 18 words`);
      if (x.d && x.s && x.d.toLowerCase().includes(String(x.s).toLowerCase())) err(w, `the clue for "${x.s}" gives its name away`);
    }
    for (const t of [q.title, q.note, ...st.flatMap(x => [x.s, x.d])]) {
      if (!t) err(w, "missing text");
      else if (/\u2014|\u2013|\s-\s/.test(t)) err(w, "dash used as a clause separator");
    }
  }
}

// Mock exams (data/forms.js, questions/mock-d*.js). The rules live in mock-rules.mjs.
{
  const mocks = ctx.QUESTIONS.filter(q => q && q.set === "mock" && (!onlyDomain || String(q.obj).split(".")[0] === onlyDomain));
  for (const [w, m] of checkMockItems(mocks)) err(w, m);
  if (full) {
    let forms = [];
    try { forms = vm.runInContext(fs.readFileSync(path.join(root, "data/forms.js"), "utf8") + "\n;FORMS;", ctx, { filename: "data/forms.js" }); } catch (e) { err("data/forms.js", "does not load: " + e.message); }
    const htmlF = fs.readFileSync(path.join(root, "index.html"), "utf8");
    for (const [w, m] of checkForms({ forms, questions: mocks, domains: O.domains, html: htmlF, files: files.filter(f => f.startsWith("mock-")) })) err(w, m);
    for (const line of formStats(forms, mocks)) console.log(line);
  }
}

if (full) {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const f of files) if (!html.includes(`src="questions/${f}`)) err("index.html", `questions/${f} has no script tag`);
  if (!html.includes('src="data/chapters.js')) err("index.html", "data/chapters.js has no script tag");
}

const n = ctx.QUESTIONS.filter(q => !onlyDomain || String(q.obj).split(".")[0] === onlyDomain).length;
for (const w of warns) console.log("warn  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(`${n} questions in ${files.length} file(s), ${objIds.size} objectives; ${errors.length} error(s), ${warns.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
