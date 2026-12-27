// The rules for content/cards.js, used by tools/check.mjs and shown to fail one by one in tests/cards.test.mjs.
// Returns a list of [where, message]. `full` adds the rules about the whole deck.
const words = s => String(s).trim().split(/\s+/).filter(Boolean).length;
const norm = s => " " + String(s).toLowerCase().replace(/[^a-z0-9+]+/g, " ").trim() + " ";
export const DECK = { total: 40, perDomain: 3, perObj: 2, ordered: 5, longest: 0.4 };

export function checkCards(cards, { objIds, domains, deep, full = false }) {
  const out = [], err = (w, m) => out.push([w, m]);
  const ids = new Set(), asked = new Set(), perObj = {}, perDom = {};
  let ordered = 0, choice = 0, longest = 0;
  for (const c of cards) {
    const w = "CARDS " + (c && c.id || "(no id)");
    if (!c || typeof c !== "object") { err(w, "not an object"); continue; }
    const m = /^card-(\d\.\d{1,2})-(\d\d)$/.exec(c.id || "");
    if (!m) err(w, "id must look like card-1.4-01");
    else if (m[1] !== c.obj) err(w, "id objective does not match obj");
    if (ids.has(c.id)) err(w, "duplicate id");
    ids.add(c.id);
    if (!objIds.has(c.obj)) err(w, `unknown objective "${c.obj}"`);
    if (deep.has(c.obj)) err(w, "its objective has a Deep lesson");
    perObj[c.obj] = (perObj[c.obj] || 0) + 1;
    const d = String(c.obj).split(".")[0]; perDom[d] = (perDom[d] || 0) + 1;
    const extra = Object.keys(c).filter(k => !["id", "obj", "q", "c", "ord", "why"].includes(k));
    if (extra.length) err(w, "unknown field " + extra.join(", "));
    if (typeof c.q !== "string" || !c.q.trim() || words(c.q) > 40) err(w, "q needs 1 to 40 words");
    if (typeof c.why !== "string" || !c.why.trim() || words(c.why) > 40) err(w, "why needs 1 to 40 words");
    if (!!c.c === !!c.ord) { err(w, "needs either c or ord"); continue; }
    const list = c.c || c.ord;
    if (!Array.isArray(list) || (c.c ? list.length !== 4 : list.length < 4 || list.length > 7)) { err(w, c.c ? "c needs exactly 4 options, right one first" : "ord needs 4 to 7 steps"); continue; }
    if (list.some(x => typeof x !== "string" || !x.trim() || words(x) > (c.c ? 10 : 4))) err(w, c.c ? "an option needs 1 to 10 words" : "a step needs 1 to 4 words");
    if (new Set(list.map(norm)).size !== list.length) err(w, "two entries are the same");
    if (/\u2014|\u2013|\s-\s/.test([c.q, c.why, ...list].join(" | "))) err(w, "dash used as a clause separator");
    const q = norm(c.q);
    if (asked.has(q)) err(w, "duplicate question");
    asked.add(q);
    if (c.c ? q.includes(norm(c.c[0])) : list.some(x => q.includes(norm(x)))) err(w, "the question contains its answer");
    if (c.ord) ordered++;
    else { choice++; if (list[0].length > Math.max(...list.slice(1).map(x => x.length))) longest++; }
  }
  for (const id in perObj) if (perObj[id] > DECK.perObj) err("CARDS", `objective ${id} has ${perObj[id]} cards (max ${DECK.perObj})`);
  if (choice && longest / choice > DECK.longest) err("CARDS", `the right option is the longest in ${longest}/${choice} cards (max 40%)`);
  if (full) {
    if (cards.length !== DECK.total) err("CARDS", `${cards.length} cards, want ${DECK.total}`);
    for (const d of domains) if ((perDom[d] || 0) < DECK.perDomain) err("CARDS", `domain ${d} has ${perDom[d] || 0} cards (min ${DECK.perDomain})`);
    if (ordered < DECK.ordered) err("CARDS", `${ordered} ordered cards (min ${DECK.ordered})`);
  }
  return out;
}
