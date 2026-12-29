// Rules for the held-out mock pool (questions/mock-d*.js) and its forms (data/forms.js).
// Each returns a list of [where, message]. Messages hold ids and counts, never question text.
const words = s => String(s).trim().split(/\s+/).filter(Boolean).length;
// Items per domain, 1 to 8.
export const SHAPE = {
  "full-1": { min: 180, dom: [20, 13, 16, 16, 16, 15, 16, 13] },
  "full-2": { min: 180, dom: [20, 13, 16, 16, 16, 15, 16, 13] },
  "half-1": { min: 90, dom: [9, 6, 8, 8, 8, 7, 8, 6] }
};
export const POOL = 310;
const longest = q => q.c[0].length > Math.max(...q.c.slice(1).map(o => o.length));
const shortest = q => q.c[0].length < Math.min(...q.c.slice(1).map(o => o.length));

export function checkMockItems(items) {
  const out = [];
  for (const q of items) {
    if (!/^mock-\d\.\d{1,2}-\d\d$/.test(q.id || "")) out.push([q.id, "a mock id ends in two digits"]);
    if (q.best !== undefined && q.best !== true) out.push([q.id, "best is true or left out"]);
    if (q.best && q.lv !== 2) out.push([q.id, "a best of several item is lv 2"]);
    if (q.best && (q.no || []).some(s => words(s) > 30)) out.push([q.id, "each no of a best of several item is at most 30 words"]);
  }
  return out;
}

export function checkForms({ forms, questions, domains, html, files = [] }) {
  const out = [], bad = (w, m) => out.push([w, m]), by = new Map(questions.map(q => [q.id, q]));
  if (!html.includes('src="data/forms.js')) bad("index.html", "data/forms.js has no script tag");
  for (const f of files) if (!html.includes(`src="questions/${f}`)) bad("index.html", `questions/${f} has no script tag`);
  const want = Object.keys(SHAPE).sort().join(), got = forms.map(f => f.id).sort().join();
  if (got !== want) bad("forms", `forms are [${got}], want [${want}]`);
  const inForm = new Map(), ever = new Set(), pool = {};
  for (const f of forms) {
    const shape = SHAPE[f.id], ids = (f.vs || {})[f.v];
    for (const l of Object.values(f.vs || {})) l.forEach(id => ever.add(id));
    if (!shape) continue;
    if (!Array.isArray(ids)) { bad(f.id, `version ${f.v} has no list`); continue; }
    if (f.min !== shape.min) bad(f.id, `lasts ${f.min} minutes, want ${shape.min}`);
    const items = [];
    for (const id of ids) {
      if (inForm.has(id)) bad(f.id, `${id} is also in ${inForm.get(id)}`);
      inForm.set(id, f.id);
      if (by.has(id)) items.push(by.get(id)); else bad(f.id, `${id} is not in the mock pool`);
    }
    shape.dom.forEach((n, i) => { const k = items.filter(q => q.obj.split(".")[0] === String(i + 1)).length; if (k !== n) bad(f.id, `domain ${i + 1} has ${k} items, want ${n}`); });
    for (const q of items) pool[q.obj] = (pool[q.obj] || 0) + 1;
    if (f.id.startsWith("full-")) for (const d of domains) for (const o of d.objectives) if (!items.some(q => q.obj === o.id)) bad(f.id, `objective ${o.id} has no item`);
    const share = (what, test, lo, hi) => { const k = items.filter(test).length, p = k / (items.length || 1); if (p < lo || p > hi) bad(f.id, `${what} in ${k}/${items.length} items, want ${lo * 100} to ${hi * 100}%`); };
    share("lv 2", q => q.lv === 2, 0.7, 1);
    share("best of several", q => q.best === true, 0.5, 1);
    share("the right option is the longest", longest, 0.15, 0.35);
    share("the right option is the shortest", shortest, 0, 0.35);
  }
  if (inForm.size !== POOL) bad("forms", `hold ${inForm.size} items, want ${POOL}`);
  for (const q of questions) if (!ever.has(q.id)) bad(q.id, "is in no form");
  for (const d of domains) {
    const ns = d.objectives.map(o => pool[o.id] || 0);
    d.objectives.forEach((o, i) => { if (ns[i] < 2) bad(`objective ${o.id}`, `has ${ns[i]} mock items, want at least 2`); });
    if (Math.max(...ns) - Math.min(...ns) > 3) bad(`domain ${d.n}`, `objectives hold ${Math.min(...ns)} to ${Math.max(...ns)} mock items, want a spread of at most 3`);
  }
  return out;
}

export function formStats(forms, questions) {
  const by = new Map(questions.map(q => [q.id, q])), p = (k, n) => `${k} (${Math.round(100 * k / (n || 1))}%)`;
  return forms.map(f => {
    const items = f.vs[f.v].map(id => by.get(id)).filter(Boolean), n = items.length, k = t => p(items.filter(t).length, n);
    return `form  ${f.id} v${f.v}: ${n} items, ${f.min} min, per domain ${[1, 2, 3, 4, 5, 6, 7, 8].map(d => items.filter(q => q.obj.startsWith(d + ".")).length).join(" ")}; lv 2 ${k(q => q.lv === 2)}, best ${k(q => q.best)}, right longest ${k(longest)}, right shortest ${k(shortest)}`;
  });
}
