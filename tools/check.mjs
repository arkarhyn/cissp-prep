// Content checker. Run from the repo root: node tools/check.mjs [--domain N] [--full]
//   --domain N  only check questions whose objective is in domain N (for writers)
//   --full      also require every objective to have its two diagnostic items,
//               and every question file to be loaded by index.html
// Exits 1 on any error. Warnings do not fail.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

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
