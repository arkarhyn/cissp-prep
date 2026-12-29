// Review sheets and verdicts for the mock pool. Sheets hold question text, so they are written outside the repo.
// The verdict files (docs/reviews/mock-<kind>.json) hold ids, verdicts and hashes only.
//   node tools/mock-review.mjs sheet facts|blind|repeat <out file> <round> <domain | ids,with,commas | stale[:domains]>
//   node tools/mock-review.mjs record facts|blind|repeat <round> <reviewer's json file>
//   node tools/mock-review.mjs status [--ids]      exits 1 unless every item in the pool has passed all three
// A verdict counts only while its hash matches the item: any change to an item sends it back to all three.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KINDS = ["facts", "blind", "repeat"];
const ctx = vm.createContext({ console });
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
load("data/outline.js"); load("data/sources.js");
for (const d of ["questions", "content"]) for (const f of fs.readdirSync(path.join(root, d)).filter(f => f.endsWith(".js")).sort()) load(d + "/" + f);
const SAMPLES = path.join(root, "docs/mock-samples.js");
if (fs.existsSync(SAMPLES)) load("docs/mock-samples.js");
const { QUESTIONS, CARDS, SCENES, DEEP, OUTLINE, MOCK_SAMPLES } = vm.runInContext("({ QUESTIONS, CARDS, SCENES, DEEP, OUTLINE, MOCK_SAMPLES: typeof MOCK_SAMPLES === 'undefined' ? [] : MOCK_SAMPLES })", ctx);
const cmp = (a, b) => { const [x, y] = [a, b].map(q => q.obj.split(".").map(Number)); return x[0] - y[0] || x[1] - y[1] || (a.id < b.id ? -1 : 1); };
const POOL = QUESTIONS.filter(q => q.set === "mock").sort(cmp), ALL = POOL.concat(MOCK_SAMPLES), by = new Map(ALL.map(q => [q.id, q]));
const sha = s => createHash("sha256").update(s).digest("hex");
const hash = q => sha(JSON.stringify([q.id, q.obj, q.lv, !!q.best, q.trap, q.q, q.c, q.why, q.no])).slice(0, 16);
const file = k => path.join(root, `docs/reviews/mock-${k}.json`);
const read = k => (fs.existsSync(file(k)) ? JSON.parse(fs.readFileSync(file(k), "utf8")) : []);
const passed = (list, q) => { const h = hash(q), l = list.filter(v => v.id === q.id && v.h === h); return l.length > 0 && l[l.length - 1].ok; };
const domOf = q => q.obj.split(".")[0];
// The shuffle of a blind sheet comes from the item and the round, so picks can be read back without keeping a key.
const order = (h, round) => [0, 1, 2, 3].sort((a, b) => (sha(h + round + a) < sha(h + round + b) ? -1 : 1));
// A sheet keeps the hashes of the items it was made from beside it: a verdict is about that text, not about what the item says by the time it is recorded.
const beside = f => f.replace(/\.\w+$/, ".hash.json");

const [cmd, kind, ...rest] = process.argv.slice(2);
if (cmd === "sheet") {
  const [out, round, which] = rest;
  let list;
  if (which.startsWith("stale")) { const v = read(kind), doms = (which.split(":")[1] || "").split(",").filter(Boolean); list = ALL.filter(q => !passed(v, q) && (!doms.length || doms.includes(domOf(q)))); if (kind === "repeat") list = list.filter(q => !q.id.startsWith("sample")); }
  else list = /^\d$/.test(which) ? POOL.filter(q => domOf(q) === which) : which.split(",").map(id => by.get(id));
  if (kind === "blind" && list.length > 40) { const n = Math.ceil(list.length / 40), size = Math.ceil(list.length / n); for (let i = 0; i < n; i++) write(out.replace(/(\.\w+)$/, `-${i + 1}$1`), list.slice(i * size, (i + 1) * size)); }
  else write(out, list);
  function write(f, items) {
    let t;
    if (kind === "blind") t = items.map(q => `[${q.id}]${q.best ? " (best of several)" : ""}\n${q.q}\n${order(hash(q), round).map((ix, i) => `${"ABCD"[i]}. ${q.c[ix]}`).join("\n")}`).join("\n\n");
    else if (kind === "facts") t = items.map(q => `[${q.id}] objective ${q.obj}, lv ${q.lv}${q.best ? ", best of several" : ""}${q.trap ? ", trap" : ""}\nSTEM: ${q.q}\nKEY: ${q.c[0]}\nWHY: ${q.why}\n${q.no.map((x, i) => `WRONG ${i + 1}: ${q.c[i + 1]}\n  NO ${i + 1}: ${x}`).join("\n")}`).join("\n\n");
    else { // every objective that has an item to judge: its mock items beside everything else on it
      const ids = new Set(items.map(q => q.id)), objs = [...new Set(items.map(q => q.obj))], one = (id, q, a) => `  [${id}] ${q} => ${a}`;
      t = objs.map(o => `## Objective ${o}\nJUDGE THESE\n${items.filter(q => q.obj === o).map(q => `  [${q.id}] ${q.q} => ${q.c[0]} (${q.why})`).join("\n")}\nOTHER MOCK ITEMS\n${POOL.filter(q => q.obj === o && !ids.has(q.id)).map(q => one(q.id, q.q, q.c[0])).join("\n") || "  none"}\nALREADY IN THE APP\n${QUESTIONS.filter(q => q.obj === o && q.set !== "mock").map(q => one(q.id, q.q, q.c[0])).concat(CARDS.filter(c => c.obj === o).map(c => one(c.id, c.q, c.c ? c.c[0] : c.ord.join(" > "))), SCENES.flatMap(s => s.spots.filter(p => p.obj === o).map(p => one(p.id, p.q, p.c[0]))), (DEEP[o] || []).filter(s => s.ex).map((s, i) => `  [deep-${o}-${i + 1}] worked example: ${s.ex}`)).join("\n")}`).join("\n\n");
    }
    fs.writeFileSync(f, t + "\n"); fs.writeFileSync(beside(f), JSON.stringify(Object.fromEntries(items.map(q => [q.id, hash(q)])))); console.log(`${path.basename(f)}: ${items.length} items, ${Math.round(t.length / 1000)} KB`);
  }
} else if (cmd === "record") {
  // facts and repeat: [{ id, ok }]. blind: [{ id, pick, alt, giveaway, rival, rivalGood }], letters as on the sheet.
  const [round, f] = rest, got = JSON.parse(fs.readFileSync(f, "utf8")), v = read(kind), fails = [], judged = JSON.parse(fs.readFileSync(beside(f), "utf8")), had = new Set(got.map(x => x.id));
  const skipped = Object.keys(judged).filter(id => !had.has(id)); if (skipped.length) console.log("not judged: " + skipped.join(", "));
  for (const x of got) {
    const q = by.get(x.id), h = judged[x.id]; if (!q || !h) { console.log((q ? "not on the sheet: " : "gone from the pool: ") + x.id); continue; }
    if (h !== hash(q)) console.log("changed since the sheet, still open: " + x.id);
    const r = { id: q.id, h, round: Number(round), ok: x.ok === true };
    if (kind === "blind") {
      const key = "ABCD"[order(h, round).indexOf(0)], why = [];
      if (x.pick !== key) why.push("pick"); if (x.alt) why.push("second answer"); if (x.giveaway) why.push("give-away");
      if (q.best && !(x.rival && x.rival !== x.pick && String(x.rivalGood || "").trim())) why.push("no rival");
      r.ok = !why.length; if (why.length) r.why = why.join(", ");
    }
    v.push(r); if (!r.ok) fails.push(q.id + (r.why ? ` (${r.why})` : ""));
  }
  fs.mkdirSync(path.dirname(file(kind)), { recursive: true });
  fs.writeFileSync(file(kind), "[\n" + v.map(x => JSON.stringify(x)).join(",\n") + "\n]\n");
  console.log(`${kind} round ${round}: ${got.length} verdicts, ${fails.length} failed${fails.length ? ": " + fails.join(", ") : ""}`);
} else if (cmd === "status") {
  const ids = process.argv.includes("--ids"); let bad = 0;
  for (const k of KINDS) {
    const v = read(k), row = [], first = [], open = [];
    for (const d of OUTLINE.domains) {
      const items = POOL.filter(q => domOf(q) === String(d.n)); let one = 0, now = 0;
      for (const q of items) { const l = v.filter(x => x.id === q.id); if (l.length && l[0].ok) one++; else if (l.length) first.push(q.id); if (passed(v, q)) now++; else open.push(q.id); }
      row.push(`D${d.n} ${one}/${now}/${items.length}`);
    }
    bad += open.length;
    console.log(`${k.padEnd(6)} first round / final / items: ${row.join("  ")}; open ${open.length}`);
    if (ids) console.log(`       failed first time (${first.length}): ${first.join(" ")}${open.length ? `\n       open: ${open.join(" ")}` : ""}`);
    const gone = [...new Set(v.map(x => x.id))].filter(id => !by.has(id)); if (gone.length) console.log(`       deleted and replaced (${gone.length}): ${gone.join(" ")}`);
    if (MOCK_SAMPLES.length && k !== "repeat") console.log(`       samples passed: ${MOCK_SAMPLES.filter(q => passed(v, q)).length} of ${MOCK_SAMPLES.length}`);
  }
  console.log(`${POOL.length} items in the pool, ${bad} verdict(s) missing.`);
  process.exit(bad || !POOL.length ? 1 : 0);
}
