"use strict";
/* CISSP Prep. Plain browser JavaScript, no build step.
 * Data: data/outline.js (OUTLINE) and questions/*.js (QUESTIONS).
 * Everything the learner does is an event in a local log (localStorage). The
 * current state is derived by replaying the log, newest wins. When sync is set
 * up, events are sent to his Google Sheet (apps-script/Code.gs) and events from
 * other devices are pulled back and merged by id. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const app = $("#app");

/* ---------- Content ---------- */
const DOMAINS = OUTLINE.domains;
const OBJS = DOMAINS.flatMap(d => d.objectives.map(o => Object.assign({ d }, o)));
const OBJ = Object.fromEntries(OBJS.map(o => [o.id, o]));
const DOM = Object.fromEntries(DOMAINS.map(d => [String(d.n), d]));
// Mock items are kept apart: QUESTION, which every quiz, drill and list draws from, does not hold them.
const QUESTION = Object.fromEntries(QUESTIONS.filter(q => q.set !== "mock").map(q => [q.id, q]));
const MOCKQ = Object.fromEntries(QUESTIONS.filter(q => q.set === "mock").map(q => [q.id, q]));
const cmpObj = (a, b) => { const [x1, y1] = a.split(".").map(Number), [x2, y2] = b.split(".").map(Number); return x1 - x2 || y1 - y2; };
const DIAG = QUESTIONS.filter(q => q.set === "diag").sort((a, b) => cmpObj(a.obj, b.obj) || a.id.localeCompare(b.id));
const diagFor = id => DIAG.filter(q => q.obj === id);
const diagDomain = n => DIAG.filter(q => q.obj.split(".")[0] === String(n));
// Practice items: everything except the held-out mock pool.
const PRACTICE = QUESTIONS.filter(q => q.set !== "mock").sort((a, b) => cmpObj(a.obj, b.obj) || a.id.localeCompare(b.id));
// The 5-item check for one objective (questions/chk-*.js).
const CHECK = QUESTIONS.filter(q => q.set === "check").sort((a, b) => a.id.localeCompare(b.id));
const checkFor = id => CHECK.filter(q => q.obj === id);
const PASS_AT = 0.8, RECHECK_DAYS = 7, DAY = 864e5;

// The audiobook (data/chapters.js). Optional: the app runs without it.
const HAS_BOOK = typeof CHAPTERS !== "undefined";
const BOOK_CH = HAS_BOOK ? CHAPTERS : [];
const chaptersFor = id => BOOK_CH.filter(c => c.objs.includes(id));
const gapsFor = id => (HAS_BOOK && GAPS[id]) || [];
const secs = s => String(s).split(":").reduce((a, x) => a * 60 + Number(x), 0);
const fmtLen = s => { const m = Math.round((typeof s === "number" ? s : secs(s)) / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`; };

// Click-through scenes (content/scenes.js). A spot has the shape of a recall card.
const SCENE = Object.fromEntries(SCENES.map(s => [s.id, s]));
const SPOTS = SCENES.flatMap(s => s.spots.map(p => Object.assign({ kind: "scn", scene: s.id }, p)));
const SPOT = Object.fromEntries(SPOTS.map(p => [p.id, p]));
const LINK = Object.fromEntries(SCENES.flatMap(s => s.links.map(l => [l.id, l])));

/* ---------- Storage ---------- */
const EV_KEY = "cissp.ev.v1", ACK_KEY = "cissp.ack.v1", SYNC_KEY = "cissp.sync.v1";
// Kept on this device only, never synced: a quiz and a lesson in progress, the Recall toggle, sequence runs.
const RUN_KEY = "cissp.run.v1", LEARN_KEY = "cissp.learn.v1", RECALL_KEY = "cissp.recall.v1", SEQ_KEY = "cissp.seq.v1", FIVE_KEY = "cissp.five.v1", SEEN_KEY = "cissp.fb.v1";
// What the sync script last said it can do, and the ids it refused.
const API_KEY = "cissp.api.v1", REFUSED_KEY = "cissp.refused.v1";
const ACK_URL_KEY = "cissp.ackurl.v1"; // the Sheet that the saved ids in ACK_KEY are in
const MOCK_KEY = "cissp.mock.v1"; // the mock exam in progress. It never expires.
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast("This browser would not save. Export a backup from Settings."); } };

let EV = lsGet(EV_KEY, []);
if (!Array.isArray(EV)) EV = [];
let ACKED = new Set(lsGet(ACK_KEY, []));
let SYNC = lsGet(SYNC_KEY, null);
let API = Number(lsGet(API_KEY, 0)) || 0;
let REFUSED = new Set(lsGet(REFUSED_KEY, []));
const evIds = () => new Set(EV.map(e => e.id));
const newId = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a, b => (b % 36).toString(36)).join(""); };

// The local date, YYYY-MM-DD.
const dayKey = at => { const d = at ? new Date(at) : new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
let S;
function derive() {
  S = { rate: {}, ans: {}, tries: {}, note: {}, st: {}, top: {}, ch: {}, exam: "", sheet: "", att: {}, open: {}, miss: {}, seen: {}, card: {}, why: {}, day: {}, scn: {}, link: {}, first: {}, sat: [], mock: {} };
  const sorted = EV.slice().sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
  for (const e of sorted) {
    switch (e.k) {
      case "rate": S.rate[e.i] = e.v; break;
      case "ans": trackMiss(e); if (!S.first[e.i]) S.first[e.i] = { ok: !!e.ok, at: e.at }; if (e.v === 1) break; S.ans[e.i] = { ok: !!e.ok, cf: e.cf, at: e.at, pick: e.t || "" }; S.tries[e.i] = (S.tries[e.i] || 0) + 1; if (e.i.startsWith("chk-")) checkAnswer(e); break;
      case "note": S.note[e.i] = { t: e.t || "", at: e.at }; break;
      case "st": S.st[e.i] = e.v; break;
      case "top": S.top[e.i] = e.v; break;
      case "ch": S.ch[e.i] = e.v; break;
      case "card": trackCard(e); break;
      case "scn": trackSpot(e); break;
      case "why": S.why[e.t] = { v: e.v, at: e.at }; break;
      case "day": S.day[e.i] = true; break;
      case "mockstart": S.sat.push(e); break;
      case "mock": S.mock[e.id] = e; break;
      case "cfg": if (e.i === "exam") S.exam = e.t || ""; else if (e.i === "sheet") S.sheet = e.t || ""; break;
    }
  }
}
// Answers given in a drill (Mixed set, Drill my misses) carry v: 1. They count for the miss list only,
// never for placement or a check, so repeats cannot inflate progress.
// An item is on the miss list from a wrong answer or a guess until a right, unguessed answer on a later day.
function trackMiss(e) {
  S.seen[e.i] = e.at;
  const m = S.miss[e.i];
  if (!e.ok || !(e.cf >= 1)) S.miss[e.i] = { at: e.at, n: (m ? m.n : 0) + 1 };
  else if (m && dayKey(e.at) > dayKey(m.at)) delete S.miss[e.i];
}
// A card answered right comes back after 3 days, then 7, 16, 35 and every 35. A miss brings it back the
// next day and starts over at 3. Days are local dates. A right answer before the due date (two devices
// that had not synced yet) changes nothing.
const CARD_STEPS = [3, 7, 16, 35];
const addDays = (at, n) => { const d = new Date(at); return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12).getTime()); };
function trackCard(e) {
  const c = S.card[e.i] || { lvl: 0, due: "" };
  if (!e.ok) { c.lvl = 0; c.due = addDays(e.at, 1); }
  else if (dayKey(e.at) >= c.due) { c.due = addDays(e.at, CARD_STEPS[Math.min(c.lvl, CARD_STEPS.length - 1)]); c.lvl++; }
  c.at = e.at; S.card[e.i] = c;
}
// A scene answer (kind scn) is a click-through, not proof: it touches nothing but the scene and, after a miss,
// the card schedule. A link found between two spots is a scn event too.
function trackSpot(e) {
  if (LINK[e.i]) { S.link[e.i] = true; return; }
  if (!SPOT[e.i]) return; // from a newer version of the site
  const p = S.scn[e.i] || { slip: false };
  p.ok = !!e.ok; if (!e.ok) p.slip = true;
  S.scn[e.i] = p; trackCard(e);
}
// A check attempt is one run through an objective's items: it ends when all are answered, and a
// repeated item starts a new one. Derived from the answers alone, so no new sync kind is needed.
function checkAnswer(e) {
  const obj = e.i.split("-")[1], need = checkFor(obj).length;
  if (!need) return;
  let a = S.open[obj];
  if (!a || a.ids.has(e.i)) a = S.open[obj] = { ids: new Set(), right: 0 };
  a.ids.add(e.i); if (e.ok) a.right++;
  if (a.ids.size === need) {
    (S.att[obj] = S.att[obj] || []).push({ at: e.at, right: a.right, n: need, pass: a.right / need >= PASS_AT });
    delete S.open[obj];
  }
}
function checkState(id) {
  const list = S.att[id] || [], passes = list.filter(a => a.pass);
  const first = passes[0], last = passes[passes.length - 1];
  const retained = !!first && last.at - first.at >= RECHECK_DAYS * DAY;
  return { list, last: list[list.length - 1], checked: !!first, retained, due: !!first && !retained && Date.now() - first.at >= RECHECK_DAYS * DAY, firstPass: first ? first.at : 0 };
}
// Another tab may have written since this one loaded: take in its events before writing, so neither erases the other's.
function mergeEv() {
  const have = evIds(), other = lsGet(EV_KEY, []);
  if (Array.isArray(other)) for (const e of other) if (e && e.id && !have.has(e.id)) EV.push(e);
}
function saveEv() { mergeEv(); lsSet(EV_KEY, EV); }
function addEv(k, i, extra) {
  const e = Object.assign({ id: newId(), at: Date.now(), k, i }, extra || {});
  EV.push(e); saveEv(); derive(); scheduleFlush(); return e;
}

/* ---------- Placement ---------- */
// rate: 3 know it cold, 2 rusty, 1 shaky, 0 new to me.  cf: 2 sure, 1 think so, 0 guess, -1 don't know.
const PL = {
  blind:    { label: "Blind spot", tier: "Deep dive", w: 4, tip: "You were sure, and it was wrong. Top priority: ISC2 sees this differently from you." },
  weak:     { label: "Weak",       tier: "Deep dive", w: 3, tip: "Missed in the diagnostic. Study the full lesson." },
  rusty:    { label: "Rusty",      tier: "Refresher", w: 2, tip: "Partly there. A refresher and a check should close it." },
  strong:   { label: "Strong",     tier: "Refresher, or test out", w: 0.5, tip: "Right and confident. Test out with a short check when it arrives." },
  untested: { label: "Not baselined", tier: "Unknown", w: 2.5, tip: "Rate it and take the diagnostic to place it." }
};
const RATE_LBL = ["New to me", "Shaky", "Rusty", "Know it cold"];
const CF_LBL = { "2": "Sure", "1": "Think so", "0": "Guess", "-1": "Didn't know" };
function place(id) {
  const r = S.rate[id];
  const a = diagFor(id).map(q => S.ans[q.id]).filter(Boolean);
  if (!a.length) {
    if (r === undefined) return { p: "untested", tentative: false };
    return { p: r === 3 ? "strong" : r === 2 ? "rusty" : "weak", tentative: true };
  }
  if (a.some(x => !x.ok && x.cf === 2)) return { p: "blind", tentative: false };
  const k = a.filter(x => x.ok).length / a.length;
  if (k === 1) return { p: a.every(x => x.cf <= 0) ? "rusty" : "strong", tentative: a.length < 2 };
  if (k > 0) return { p: r === undefined || r >= 2 ? "rusty" : "weak", tentative: a.length < 2 };
  return { p: "weak", tentative: a.length < 2 };
}
const objWeight = o => o.d.weight / o.d.objectives.length;
function noteOk(id) { return ((S.note[id] && S.note[id].t) || "").trim().length >= 40; }
function objStates(id) {
  return [
    { k: "Studied", on: S.st[id] === 1 },
    { k: "Explained", on: noteOk(id) },
    { k: "Checked", on: checkState(id).checked },
    { k: "Retained", on: checkState(id).retained }
  ];
}
function queue() {
  return OBJS.filter(o => S.st[o.id] !== 1)
    .map(o => { const pl = place(o.id); return { o, pl, score: objWeight(o) * PL[pl.p].w }; })
    .sort((a, b) => b.score - a.score || cmpObj(a.o.id, b.o.id));
}
// A chapter's priority: the exam weight it covers, scaled by how weak you are there.
const chapterScore = c => c.objs.reduce((s, id) => s + objWeight(OBJ[id]) * PL[place(id).p].w, 0);
function listenOrder() {
  return BOOK_CH.filter(c => S.ch[c.n] !== 1)
    .map(c => ({ c, score: chapterScore(c) }))
    .sort((a, b) => b.score - a.score || a.c.n - b.c.n).map(x => x.c);
}
function baselineStatus() {
  const rated = OBJS.filter(o => S.rate[o.id] !== undefined).length;
  const answered = DIAG.filter(q => S.ans[q.id]).length;
  return { rated, answered, rateDone: rated === OBJS.length, diagDone: DIAG.length > 0 && answered === DIAG.length };
}
function weightedSplit() {
  const out = { strong: 0, rusty: 0, weak: 0, blind: 0, untested: 0 };
  for (const o of OBJS) out[place(o.id).p] += objWeight(o);
  return out;
}

/* ---------- Sync with the Google Sheet ---------- */
let flushing = false, flushTimer = 0, syncState = "local", syncMsg = "";
// Kinds the first sync script would drop. They wait on the device until the script reports api 2.
const NEEDS_API2 = new Set(["card", "why", "day", "scn", "mockstart", "mock"]);
const held = e => API < 2 && NEEDS_API2.has(e.k);
const pending = () => EV.filter(e => !ACKED.has(e.id) && !REFUSED.has(e.id) && !held(e));
const saveAck = () => { lsSet(ACK_KEY, Array.from(ACKED)); lsSet(ACK_URL_KEY, SYNC.url); };
// What one Sheet has saved or refused says nothing about another. With a new one, every action is sent again;
// the script skips those it already has.
function useSheet() {
  if (lsGet(ACK_URL_KEY, "") === SYNC.url) return;
  ACKED = new Set(); REFUSED = new Set(); API = 0;
  saveAck(); lsSet(REFUSED_KEY, []); lsSet(API_KEY, 0);
}
function setApi(j) { const v = Number(j.api) || 1; if (v !== API) { API = v; lsSet(API_KEY, API); } }
let retried = false; // refused events get one more try per launch
function setSync(s, msg) {
  syncState = s; syncMsg = msg || "";
  const el = $("#sync"); if (!el) return;
  const n = pending().length;
  el.dataset.s = !SYNC ? "local" : s === "err" ? "err" : n ? "pend" : "ok";
  $("span", el).textContent = !SYNC ? "This device" : s === "err" ? "Sync error" : n ? `${n} to sync` : "Synced";
  el.title = !SYNC ? "Saved on this device only. Set up sync in Settings." : syncMsg || "";
}
function scheduleFlush() { setSync(syncState); clearTimeout(flushTimer); flushTimer = setTimeout(flush, 1500); }
async function flush(opts) {
  if (!SYNC || flushing) return;
  const again = retried ? [] : EV.filter(e => REFUSED.has(e.id) && !ACKED.has(e.id) && !held(e));
  if (!pending().length && !again.length) { setSync("ok"); return; }
  flushing = true;
  const to = SYNC; // sync can be turned off or moved to another Sheet while an answer is on its way
  const lost = new Set(); // sent, but neither saved nor refused by name
  const send = async batch => {
    const r = await fetch(to.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ key: to.key, events: batch }), keepalive: !!(opts && opts.keepalive) && JSON.stringify(batch).length < 60000 });
    const j = await r.json();
    if (SYNC !== to) return;
    if (!j.ok) throw new Error(j.error || "rejected");
    setApi(j);
    // The script lists a refused event under `done` as well, so `rejected` is read first.
    const no = new Set(j.rejected || []), yes = new Set(j.done || []);
    for (const e of batch) {
      if (no.has(String(e.id).slice(0, 80))) REFUSED.add(e.id);
      else if (yes.has(e.id)) { ACKED.add(e.id); REFUSED.delete(e.id); }
      else lost.add(e.id);
    }
    saveAck(); lsSet(REFUSED_KEY, Array.from(REFUSED));
  };
  try {
    for (let p; SYNC === to && (p = pending().filter(e => !lost.has(e.id))).length;) await send(p.slice(0, 100));
    if (again.length) { retried = true; for (let i = 0; SYNC === to && i < again.length; i += 100) await send(again.slice(i, i + 100)); }
    if (SYNC !== to) return;
    if (lost.size) throw new Error("not acknowledged");
    setSync("ok", "Synced " + new Date().toLocaleTimeString());
  } catch (e) { if (SYNC === to) setSync("err", "Sync failed: " + e.message + ". Will retry."); }
  finally { flushing = false; if (SYNC && SYNC !== to) flush(); }
}
async function pull() {
  if (!SYNC) return false;
  const to = SYNC;
  try {
    const r = await fetch(to.url + "?key=" + encodeURIComponent(to.key) + "&t=" + Date.now());
    const j = await r.json();
    if (SYNC !== to) return false;
    if (!j.ok) throw new Error(j.error || "rejected");
    setApi(j);
    const have = evIds(); let added = 0;
    const mine = new Map(EV.map(e => [e.id, e]));
    for (const row of j.rows || []) {
      const [at, k, i, v, ok, cf, t, id, x] = row;
      ACKED.add(id);
      if (have.has(id)) {
        // Before the Item column was text, Sheets stored "1.10" as 1.1. Take the repaired
        // value from the Sheet, but only ever "1.1" -> "1.10", never the reverse.
        const e = mine.get(id);
        if (e && e.i !== i && /^[1-8]\.\d0$/.test(i) && e.i === String(Number(i))) { e.i = i; added++; }
        continue;
      }
      const e = { id, at: Number(at), k, i };
      if (v !== "" && v != null) e.v = Number(v);
      if (ok !== "" && ok != null) e.ok = Number(ok);
      if (cf !== "" && cf != null) e.cf = Number(cf);
      if (t !== "" && t != null) e.t = String(t);
      if (x && typeof x === "object") e.x = x;
      EV.push(e); added++;
    }
    saveEv(); saveAck(); derive();
    setSync("ok", "Pulled " + new Date().toLocaleTimeString());
    return added > 0;
  } catch (e) { if (SYNC === to) setSync("err", "Could not reach the Sheet: " + e.message); return false; }
}
function parseSyncLink(s) {
  s = String(s || "").trim();
  const m = /#sync=([^&\s]+)/.exec(s); if (m) s = decodeURIComponent(m[1]);
  const bar = s.lastIndexOf("|"); if (bar < 0) return null;
  const url = s.slice(0, bar).trim(), key = s.slice(bar + 1).trim();
  if (!/^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(url) || key.length < 16) return null;
  return { url, key };
}
async function connect(cfg) {
  SYNC = cfg; lsSet(SYNC_KEY, SYNC); useSheet();
  await pull();
  if (syncState === "err") return false;
  await flush();
  return true;
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush({ keepalive: true }); });
window.addEventListener("online", () => flush());

/* ---------- Helpers ---------- */
function toast(msg) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#14213D;color:#fff;padding:10px 16px;border-radius:10px;z-index:50;max-width:90vw;font-size:14px"; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 3200);
}
const pill = (p, tentative) => `<span class="pill pl-${p}" title="${esc(PL[p].tip)}">${esc(PL[p].label)}${tentative ? " ?" : ""}</span>`;
const pct = x => Math.round(x * 100) + "%";
const daysUntil = d => { if (!d) return null; const t = new Date(d + "T09:00:00"); return Math.ceil((t - Date.now()) / 864e5); };
const fmtDate = at => new Date(at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

const LENS = [
  "People's safety comes first, always.",
  "Senior management owns the risk and makes the decision. Security advises.",
  "Understand the business, the asset and the risk before picking a control.",
  "Policy and process before technology. Follow the plan rather than improvise.",
  "Stay inside the law, the contract and your authority. Bring in legal, HR or management rather than act alone.",
  "Several answers are true. Pick the one that is BEST, FIRST or MOST at the right level: the root cause, not the symptom.",
  "You are the advisor and manager, not the person at the keyboard."
];
const lensCard = () => `<div class="card"><h3 style="margin-top:0">The ISC2 lens</h3><p class="small muted">The exam rewards the manager's answer. Hands-on instincts are the most common trap for practitioners.</p><ol class="small">${LENS.map(l => `<li>${esc(l)}</li>`).join("")}</ol></div>`;

/* ---------- Router ---------- */
let view = "";
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith("sync=")) { handleSyncHash(h); return; }
  const [v, a, b] = h.split("/");
  clearInterval(seqTimer);
  view = v || "home";
  const nav = view === "diag" && String(a).startsWith("ch") ? "listen" : { rate: "baseline", diag: "baseline", results: "baseline", obj: "map", check: "map", session: "home", five: "home", scene: "home", mocks: "home", mock: "home", mockres: "home", mixed: "drills", misses: "drills", seq: "drills" }[view] || view;
  $$("nav a").forEach(x => x.classList.toggle("on", x.dataset.nav === nav));
  window.scrollTo(0, 0);
  switch (view) {
    case "baseline": return renderBaseline();
    case "rate": return renderRate(a || "1");
    case "diag": return renderDiag(a || "1");
    case "results": return renderResults();
    case "map": return renderMap();
    case "obj": return OBJ[a] ? renderObj(a) : renderMap();
    case "check": return OBJ[a] ? renderDiag("k" + a) : renderMap();
    case "session": return renderSession();
    case "drills": return renderDrills();
    case "mixed": return renderDiag("mix");
    case "misses": return renderDiag("miss");
    case "seq": return SEQ[a] ? renderSeq(SEQ[a], b) : renderDrills();
    case "five": return renderFive();
    case "scene": return SCENE[a] ? renderScene(a, b) : renderHome();
    case "mocks": return renderMocks();
    case "mock": return a === "run" ? renderMockRun() : form(a) ? renderMockStart(form(a)) : renderMocks();
    case "mockres": return renderMockRes(a);
    case "listen": return renderListen();
    case "notes": return renderNotes();
    case "settings": return renderSettings();
    default: view = "home"; return renderHome();
  }
}
async function handleSyncHash(h) {
  const cfg = parseSyncLink("#" + h);
  history.replaceState(null, "", location.pathname + location.search + "#settings");
  if (!cfg) { toast("That sync link is not valid."); route(); return; }
  if (SYNC && SYNC.url !== cfg.url) renderSwitch(cfg); else await connectLink(cfg);
}
function renderSwitch(cfg) {
  view = "settings";
  app.innerHTML = `<h1>Switch to a different Sheet?</h1><div class="card"><p>This device already syncs, and this link goes to a <b>different Sheet</b>.</p>
    <p>If you switch, the ${EV.length} actions saved here are copied to the new Sheet, and what the new Sheet holds is added here. Your current Sheet keeps its copy.</p>
    <p class="small muted">Switch only if this link is your own.</p>
    <div class="row"><button class="btn pri" id="swNo">Keep my current Sheet</button><button class="btn" id="swYes">Switch</button></div></div>`;
  $("#swNo", app).onclick = route;
  $("#swYes", app).onclick = () => { app.innerHTML = `<h1>Connecting to the new Sheet...</h1>`; connectLink(cfg); };
}
async function connectLink(cfg) {
  toast("Connecting to your Sheet...");
  const ok = await connect(cfg);
  toast(ok ? "Sync is on for this device." : "Saved the link, but the Sheet did not answer. Check Settings.");
  route();
}
window.addEventListener("hashchange", route);
// Start a page again even when it is already the one in the address (a link to it would do nothing).
const go = h => { RUN = null; if (location.hash === h) route(); else location.hash = h; };

/* ---------- Today ---------- */
function renderHome() {
  const b = baselineStatus();
  const days = daysUntil(S.exam);
  const q = queue();
  const done = OBJS.filter(o => S.st[o.id] === 1).length;
  let html = `<h1>Today</h1>` + fiveCard();
  if (!b.rateDone || !b.diagDone) {
    html += `<div class="card hl"><div class="dom">Start here</div><h2 style="margin-top:4px">Baseline: find out where to spend your time</h2>
      <ol class="steps">
        <li class="${b.rateDone ? "done" : ""}"><div class="grow"><b>Rate yourself</b> on all ${OBJS.length} objectives <span class="muted small">(${b.rated}/${OBJS.length}, about 10 minutes)</span></div></li>
        <li class="${b.diagDone ? "done" : ""}"><div class="grow"><b>Diagnostic</b>: two questions per objective, with how sure you are <span class="muted small">(${b.answered}/${DIAG.length}, eight 10 minute chunks)</span></div></li>
        <li><div class="grow"><b>Results</b>: a heat map and your study order</div></li>
      </ol>
      <a class="btn pri" href="${!b.rateDone ? "#rate/" + firstUnrated() : "#diag/" + firstUndiagnosed()}">${!b.rateDone ? (b.rated ? "Continue rating" : "Start rating") : (b.answered ? "Continue diagnostic" : "Start diagnostic")}</a>
      ${b.answered ? ` <a class="btn" href="#results">See results so far</a>` : ""}</div>`;
  }
  html += resumeCard();
  if (EV.length) html += sceneCard();
  if (EV.length) html += sessionCard();
  html += drillsCard();
  html += mockLine();
  html += `<div class="grid2">
    <div class="card"><div class="dom">Exam</div>${days == null ? `<p>No date set.</p><a class="btn sm" href="#settings">Set exam date</a>` :
      `<div class="big">${days > 0 ? days : 0}</div><div class="muted">days to ${esc(S.exam)}</div><p class="small">${paceLine(days, OBJS.length - done)}</p>`}</div>
    <div class="card"><div class="dom">Objectives studied</div><div class="big">${done}<span class="muted" style="font-size:18px"> / ${OBJS.length}</span></div><div class="bar" style="margin-top:10px"><i style="width:${pct(done / OBJS.length)}"></i></div><p class="small"><a href="#map">Open the tracker</a></p></div>
    ${HAS_BOOK ? (c => c ? `<div class="card"><div class="dom">Listen next</div><p style="margin:6px 0 2px"><b>Ch ${c.n}</b> ${esc(c.title)}</p><p class="small muted">${fmtLen(c.len)} · objectives ${c.objs.slice().sort(cmpObj).join(", ")}</p><a class="btn sm" href="#listen">All chapters</a></div>` : "")(listenOrder()[0]) : ""}
  </div>`;
  html += `<div class="card"><div class="spread"><h2 style="margin:0">Study next</h2><a class="small" href="#map">All objectives</a></div>
    <p class="small muted">Ordered by exam weight and weakness. Blind spots come first.</p>
    <ul class="olist">${q.slice(0, 6).map(({ o, pl }) => objRow(o, pl)).join("")}</ul></div>`;
  html += lensCard();
  // Once today's five are done, nothing on the page asks for more.
  app.innerHTML = S.day[dayKey()] ? html.replace(/btn pri\b/g, "btn") : html;
  const more = $("#fiveGo", app); if (more) more.onclick = goFive;
}
function paceLine(days, left) {
  if (days <= 0) return "Exam day has passed. Update the date in Settings.";
  if (!left) return "Every objective is marked studied. Keep reviewing.";
  const weeks = Math.max(days - 21, 7) / 7;
  return `To finish ${left} objectives three weeks before the exam (leaving time for mock exams): about ${Math.ceil(left / weeks)} per week.`;
}
const firstUnrated = () => { const o = OBJS.find(o => S.rate[o.id] === undefined); return o ? o.d.n : 1; };
const firstUndiagnosed = () => { const q = DIAG.find(q => !S.ans[q.id]); return q ? q.obj.split(".")[0] : 1; };
function objRow(o, pl) {
  pl = pl || place(o.id);
  const st = objStates(o.id);
  return `<li><a href="#obj/${o.id}"><span class="pill">${o.id}</span><span class="t">${esc(o.title)}</span>${pill(pl.p, pl.tentative)}<span class="pips" title="${st.map(s => s.k + (s.on ? ": yes" : ": not yet")).join(", ")}">${st.map(s => `<i class="${s.on ? "on" : ""}"></i>`).join("")}</span></a></li>`;
}

/* ---------- Baseline ---------- */
function renderBaseline() {
  const b = baselineStatus();
  app.innerHTML = `<h1>Baseline</h1>
  <p class="muted">Knowing something at work is not the same as knowing ISC2's answer. The baseline checks your own rating against real questions, and the questions you get wrong while sure are the most useful thing it finds.</p>
  <div class="card"><div class="spread"><h2 style="margin:0">1. Rate yourself</h2><span class="muted small">${b.rated}/${OBJS.length}</span></div>
    <div class="bar" style="margin:10px 0"><i style="width:${pct(b.rated / OBJS.length)}"></i></div>
    <p class="small muted">For each objective: Know it cold, Rusty, Shaky, or New to me. Go with your first instinct.</p>
    <a class="btn ${b.rateDone ? "" : "pri"}" href="#rate/${firstUnrated()}">${b.rateDone ? "Review ratings" : b.rated ? "Continue" : "Start"}</a></div>
  <div class="card"><div class="spread"><h2 style="margin:0">2. Diagnostic</h2><span class="muted small">${b.answered}/${DIAG.length}</span></div>
    <p class="small muted">Two questions per objective. After picking an answer, say how sure you are. "I don't know" is a fine answer: it is better than a lucky guess.</p>
    <ul class="olist">${DOMAINS.map(d => { const qs = diagDomain(d.n), n = qs.filter(q => S.ans[q.id]).length; return `<li><a href="#diag/${d.n}"><span class="pill">D${d.n}</span><span class="t">${esc(d.name)} <span class="muted small">(${d.weight}% of the exam)</span></span><span class="small muted">${qs.length ? `${n}/${qs.length}` : "coming soon"}</span>${qs.length && n === qs.length ? pill("strong").replace("Strong", "Done") : ""}</a></li>`; }).join("")}</ul></div>
  <div class="card"><h2 style="margin-top:0">3. Results</h2><p class="small muted">A heat map of all ${OBJS.length} objectives and the order to study them. It fills in as you go.</p><a class="btn ${b.diagDone ? "pri" : ""}" href="#results">See results</a></div>
  ${lensCard()}`;
}

function renderRate(n) {
  const d = DOM[n] || DOMAINS[0];
  const tabs = DOMAINS.map(x => { const r = x.objectives.filter(o => S.rate[o.id] !== undefined).length; return `<a class="btn sm ${String(x.n) === String(d.n) ? "on" : ""}" href="#rate/${x.n}">D${x.n} <span class="muted">${r}/${x.objectives.length}</span></a>`; }).join("");
  const next = DOMAINS.find(x => x.n > d.n);
  app.innerHTML = `<h1>Rate yourself</h1>
  <p class="muted small">How well do you know each objective <i>as ISC2 tests it</i>? Tap one per objective. You can change it any time.</p>
  <div class="tabs">${tabs}</div>
  <div class="card"><div class="dom">Domain ${d.n} · ${d.weight}% of the exam</div><h2 style="margin-top:4px">${esc(d.name)}</h2>
  ${d.objectives.map(o => `<div class="obj" data-obj="${o.id}"><div class="t"><span class="id">${o.id}</span>${esc(o.title)}</div>
    <div class="topics">${o.topics.map(esc).join(" · ")}</div>
    <div class="rate">${[3, 2, 1, 0].map(v => `<button data-v="${v}" class="${S.rate[o.id] === v ? "sel" : ""}">${RATE_LBL[v]}</button>`).join("")}</div></div>`).join("")}
  </div>
  <div class="row">${next ? `<a class="btn pri" href="#rate/${next.n}">Next: Domain ${next.n}</a>` : `<a class="btn pri" href="#diag/${firstUndiagnosed()}">Start the diagnostic</a>`}<a class="btn" href="#baseline">Back to baseline</a></div>`;
  $$(".rate button", app).forEach(btn => btn.onclick = () => {
    const box = btn.closest(".obj"), id = box.dataset.obj, v = Number(btn.dataset.v);
    if (S.rate[id] !== v) addEv("rate", id, { v });
    $$("button", box).forEach(x => x.classList.toggle("sel", x === btn));
    const r = d.objectives.filter(o => S.rate[o.id] !== undefined).length;
    const tab = $(`.tabs a[href="#rate/${d.n}"] .muted`, app); if (tab) tab.textContent = `${r}/${d.objectives.length}`;
  });
}

/* ---------- Diagnostic runner ---------- */
let RUN = null;
const RUN_KEEP = DAY, LESSON_KEEP = 14 * DAY, DRILL_N = 10;
// A quiz set is a domain's diagnostic ("3"), a book chapter's objectives ("ch7", always all items),
// one objective's check ("k1.7"), or a drill ("mix", "miss") that picks its own items.
function quizSet(n) {
  n = String(n);
  if (n === "mix") return { key: n, label: "Mixed set", back: "#drills", backLbl: "Drills", drill: true, hash: "#mixed", make: mixedItems, all: [] };
  if (n === "miss") return { key: n, label: "My misses", back: "#drills", backLbl: "Drills", drill: true, hash: "#misses", make: missItems, all: [] };
  if (n.startsWith("ch") && HAS_BOOK) {
    const c = CHAPTERS.find(c => "ch" + c.n === n);
    if (c) return { key: n, label: `Chapter ${c.n}`, back: "#listen", backLbl: "Listen", ch: c, all: DIAG.filter(q => c.objs.includes(q.obj)) };
  }
  if (n.startsWith("k") && OBJ[n.slice(1)]) {
    const id = n.slice(1);
    return { key: n, label: `Check ${id}`, back: "#obj/" + id, backLbl: "Objective " + id, chk: id, all: checkFor(id) };
  }
  const d = DOM[n] || DOMAINS[0];
  return { key: String(d.n), label: `Domain ${d.n}`, back: "#baseline", backLbl: "Baseline", d, all: diagDomain(d.n) };
}
// Runs that would otherwise start over are kept for a day. A domain's diagnostic needs no copy: it already skips what you answered.
const keeps = set => !!(set.drill || set.chk || set.ch);
function saveRun() {
  if (!RUN || !keeps(quizSet(RUN.dom)) || (!RUN.i && RUN.phase === "pick")) return;
  lsSet(RUN_KEY, Object.assign({}, RUN, { list: RUN.list.map(q => q.id), at: Date.now() }));
}
// A domain's diagnostic skips what is answered, so a reload would jump past the feedback on screen, tags included.
// That one screen is kept on its own, apart from RUN_KEY, so it never replaces a half-done check.
function saveFeedback() { lsSet(SEEN_KEY, Object.assign({}, RUN, { list: RUN.list.map(q => q.id), at: Date.now() })); }
function savedFeedback(key, hash) {
  const v = lsGet(SEEN_KEY, null);
  if (!v || v.dom !== key || v.fresh !== hash || v.phase !== "fb" || !(Date.now() - v.at < RUN_KEEP) || !v.list.every(id => QUESTION[id]) || !EV.some(e => e.id === v.a.id)) return null;
  // Later questions may have been answered in the Five or on another device since.
  return Object.assign({}, v, { list: v.list.filter((id, i) => i <= v.i || v.retake || !S.ans[id]).map(id => QUESTION[id]) });
}
function dropRun(key) { const v = lsGet(RUN_KEY, null); if (v && v.dom === key) localStorage.removeItem(RUN_KEY); }
function savedRun(key, hash) {
  const v = lsGet(RUN_KEY, null);
  if (!v || v.dom !== key || v.fresh !== hash || !(Date.now() - v.at < RUN_KEEP)) return null;
  if (!Array.isArray(v.list) || !v.list.length || !(v.i < v.list.length) || v.list.some(id => !QUESTION[id])) return null;
  if (String(key).startsWith("k")) {
    // Resume a check only if the log agrees on what has been answered so far. If it was started again
    // elsewhere, carrying on here would never complete an attempt.
    const ids = v.list.slice(0, v.i + (v.phase === "fb" ? 1 : 0)), open = S.open[String(key).slice(1)];
    if (ids.length < v.list.length && !(open && open.ids.size === ids.length && ids.every(id => open.ids.has(id)))) return null;
  }
  return Object.assign({}, v, { list: v.list.map(id => QUESTION[id]), resumed: true });
}
function renderDiag(n) {
  const set = quizSet(n), all = set.all;
  if (!set.drill && !all.length) { app.innerHTML = `<h1>${set.label} questions</h1><div class="card"><p>These questions are not written yet.</p><a class="btn" href="${set.back}">Back</a></div>`; return; }
  const retake = !!set.drill || !!set.ch || !!set.chk || location.hash.endsWith("/retake");
  if (!RUN || RUN.dom !== set.key || RUN.retake !== retake || (set.chk && RUN.fresh !== location.hash)) {
    RUN = keeps(set) ? savedRun(set.key, location.hash) : savedFeedback(set.key, location.hash);
    if (!RUN) {
      const list = set.drill ? set.make() : retake ? all : all.filter(q => !S.ans[q.id]);
      if (set.drill && !list.length) return renderDrills();
      RUN = { dom: set.key, retake, list, i: 0, right: 0, blind: [], pick: null, order: null, phase: "pick", fresh: location.hash, a: null, log: [] };
    }
  }
  if (!RUN.list.length || RUN.i >= RUN.list.length) {
    dropRun(set.key);
    return set.drill ? renderDrillDone(set) : set.chk ? renderCheckDone(set) : set.ch ? renderChapterDone(set) : renderDiagDone(set.d, all);
  }
  const q = RUN.list[RUN.i];
  if (!RUN.order) RUN.order = shuffle([0, 1, 2, 3]);
  const o = OBJ[q.obj];
  const fb = RUN.phase === "fb";
  app.innerHTML = `<div class="qhead"><a href="${set.back}">${set.backLbl}</a><span>${set.label} · ${RUN.i + 1} of ${RUN.list.length}</span></div>
  <div class="bar" style="margin-bottom:12px"><i style="width:${pct(RUN.i / RUN.list.length)}"></i></div>
  ${RUN.resumed ? `<p class="small muted">Picked up where you left off. <button class="lnk" id="over">Start over</button></p>` : ""}
  ${quizCard(q, RUN, !!set.drill)}
  ${fb ? `<div class="row nextbar"><button class="btn pri" id="next">${RUN.i + 1 < RUN.list.length ? "Next question" : "Finish"}</button><a class="btn" href="#obj/${o.id}">Open objective ${o.id}</a></div>` : ""}`;
  const over = $("#over", app); if (over) over.onclick = () => { dropRun(set.key); go(location.hash); };
  if (!RUN.shown) RUN.shown = Date.now();
  bindQuiz(q, RUN, (pick, cf) => answer(q, pick, cf));
  if (fb) $("#next", app).onclick = () => {
    Object.assign(RUN, { i: RUN.i + 1, pick: null, order: null, a: null, phase: "pick", resumed: false, shown: Date.now(), picked: 0 });
    if (!keeps(set)) localStorage.removeItem(SEEN_KEY);
    if (RUN.i < RUN.list.length) saveRun();
    renderDiag(set.key); window.scrollTo(0, 0);
  };
}
// One question: the options, then how sure, or the feedback. `r` holds the state: order, pick, phase, a.
function quizCard(q, r, hideTopic) {
  const o = OBJ[q.obj], fb = r.phase === "fb";
  return `<div class="card">
    <div class="dom">${hideTopic && !fb ? "Topic shown after you answer" : `${o.id} ${esc(o.title)}`}</div>
    <div class="stem">${esc(q.q)}</div>
    <div class="opts">${r.order.map(ix => {
      let cls = "opt";
      if (fb) { if (ix === 0) cls += " right"; else if (r.pick === ix) cls += " wrong"; }
      else if (r.pick === ix) cls += " sel";
      return `<button class="${cls}" data-ix="${ix}" ${fb ? "disabled" : ""}>${esc(q.c[ix])}</button>`;
    }).join("")}</div>
    ${!fb ? `<div class="conf ${r.pick == null ? "hide" : ""}"><div class="lbl">How sure are you?</div><div class="row">
        <button class="btn" data-cf="2">Sure</button><button class="btn" data-cf="1">Think so</button><button class="btn" data-cf="0">Guess</button></div></div>
      <p class="small" style="margin:12px 0 0"><button class="lnk" id="dk">I don't know this one</button></p>
      <p class="small muted keys">Keys: 1 to 4 to answer, then S, T or G for how sure. D for don't know, Enter for next.</p>` : feedback(q, r.a) + (r.a && !r.a.ok && r.a.pick !== "" ? whyRow(r.a.id) : "")}
  </div>`;
}
function bindQuiz(q, r, done, changed) {
  if (r.phase === "fb") { if (r.a) bindWhy(q.id, r.a.id); return; }
  $$(".opt", app).forEach(b => b.onclick = () => { r.pick = Number(b.dataset.ix); r.picked = Date.now(); $$(".opt", app).forEach(x => x.classList.toggle("sel", x === b)); $(".conf", app).classList.remove("hide"); if (changed) changed(); });
  $$("[data-cf]", app).forEach(b => b.onclick = () => done(r.pick, Number(b.dataset.cf)));
  $("#dk", app).onclick = () => { r.picked = 0; done(null, -1); };
}
// Saves an answer and puts the feedback state into `r`. Time runs from the first showing to the pick.
const msSince = (from, to) => Math.max(1, Math.round((to || Date.now()) - (from || Date.now())));
function saveAnswer(q, r, pick, cf, drill) {
  const ok = pick === 0, t = pick == null ? "" : String(pick);
  const e = addEv("ans", q.id, Object.assign({ ok: ok ? 1 : 0, cf, t, x: { ms: msSince(r.shown, r.picked) } }, drill ? { v: 1 } : {}));
  r.pick = pick; r.phase = "fb"; r.a = { ok, cf, pick: t, id: e.id };
  return ok;
}
function answer(q, pick, cf) {
  const ok = saveAnswer(q, RUN, pick, cf, quizSet(RUN.dom).drill);
  if (ok) RUN.right++;
  if (!ok && cf === 2) RUN.blind.push(q.obj);
  RUN.log.push({ id: q.id, ok, cf });
  if (keeps(quizSet(RUN.dom))) saveRun(); else saveFeedback();
  renderDiag(RUN.dom);
}
// After a wrong pick: what happened? One tap, optional, and another tap replaces it.
const WHY_LBL = ["Didn't know", "Misread", "Overthought", "Picked the technical fix"];
const whyRow = id => !id ? "" : `<p class="small muted" style="margin:12px 0 6px">What happened? Optional.</p><div class="tags">${WHY_LBL.map((t, i) => { const on = !!S.why[id] && S.why[id].v === i + 1; return `<button class="btn ${on ? "on" : ""}" data-tag="${i + 1}" aria-pressed="${on}">${t}</button>`; }).join("")}</div>`;
function saveWhy(item, id, v) {
  const was = S.why[id];
  if (was && was.v === v) return;
  addEv("why", item, { v, t: id, at: Math.max(Date.now(), was ? was.at + 1 : 0) }); // two quick taps must keep their order
}
function bindWhy(item, id) {
  $$("[data-tag]", app).forEach(b => b.onclick = () => {
    saveWhy(item, id, Number(b.dataset.tag));
    $$("[data-tag]", app).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    const n = $("#next", app); if (n && n.focus) n.focus({ preventScroll: true }); // so Enter goes on
  });
}
// Laptop keys for any quiz. Enter is left alone on a focused link or button, which already acts on it.
document.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !$(".opts", app)) return;
  const at = e.target && e.target.closest ? e.target : null;
  if (at && at.closest("input,textarea,select")) return;
  const k = e.key.toLowerCase(), cf = { s: "2", t: "1", g: "0" }[k], conf = $(".conf", app);
  let b = null;
  if (/^[1-4]$/.test(k)) b = $$(".opt", app)[Number(k) - 1];
  else if (cf && conf && !conf.classList.contains("hide")) b = $(`[data-cf="${cf}"]`, app);
  else if (k === "d") b = $("#dk", app);
  else if (k === "enter" && !(at && at.closest("a,button:not(.opt),summary"))) b = $("#next", app);
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});
function feedback(q, a) {
  const pick = a && a.pick !== "" ? Number(a.pick) : null;
  const ok = a && a.ok;
  const rival = q.best && !(pick > 0); // best of several: say why the closest one loses, even after a right answer
  const others = [1, 2, 3].filter(ix => ix !== pick && !(rival && ix === 1));
  return `<div class="fb ${ok ? "ok" : "bad"}"><b>${ok ? "Correct" : pick == null ? "Marked as don't know" : "Not the best answer"}${a && !ok && a.cf === 2 ? " · blind spot" : ""}</b>
    <p class="why">${esc(q.why)}</p>
    ${pick != null && pick > 0 ? `<p class="why"><b style="display:inline">Your pick:</b> ${esc(q.no[pick - 1])}</p>` : ""}
    ${rival ? `<p class="why"><b style="display:inline">Closest rival:</b> ${esc(q.c[1])}. ${esc(q.no[0])}</p>` : ""}
    ${q.trap && !ok ? `<div class="trapnote">Trap: the tempting answer here is the hands-on fix. ISC2 wanted the manager's answer.</div>` : ""}
    <details><summary class="small">Why not the others</summary>${others.map(ix => `<p class="no"><b style="display:inline">${esc(q.c[ix])}:</b> ${esc(q.no[ix - 1])}</p>`).join("")}</details></div>`;
}
function renderDiagDone(d, all) {
  const answered = all.filter(q => S.ans[q.id]);
  const right = answered.filter(q => S.ans[q.id].ok).length;
  const blind = all.filter(q => S.ans[q.id] && !S.ans[q.id].ok && S.ans[q.id].cf === 2);
  const next = DOMAINS.find(x => x.n > d.n && diagDomain(x.n).some(q => !S.ans[q.id])) || DOMAINS.find(x => diagDomain(x.n).some(q => !S.ans[q.id]));
  RUN = null;
  app.innerHTML = `<h1>Domain ${d.n} done</h1>
  <div class="card"><div class="dom">${esc(d.name)}</div><div class="big">${right}<span class="muted" style="font-size:18px"> / ${answered.length} right</span></div>
  ${blind.length ? `<p>Blind spots (sure, but wrong): ${blind.map(q => `<a href="#obj/${q.obj}">${q.obj}</a>`).join(", ")}</p>` : `<p class="muted">No blind spots in this domain.</p>`}
  <ul class="olist">${d.objectives.map(o => objRow(o)).join("")}</ul></div>
  <div class="row">${next ? `<a class="btn pri" href="#diag/${next.n}">Next: Domain ${next.n}</a>` : `<a class="btn pri" href="#results">See results</a>`}<a class="btn" href="#results">Results so far</a><button class="btn" id="again">Retake this domain</button></div>`;
  $("#again", app).onclick = () => go(`#diag/${d.n}/retake`);
}

function renderCheckDone(set) {
  const id = set.chk, o = OBJ[id], all = set.all;
  const right = all.filter(q => S.ans[q.id] && S.ans[q.id].ok).length;
  const pass = right / all.length >= PASS_AT;
  const testout = location.hash.endsWith("/testout");
  const blind = all.filter(q => S.ans[q.id] && !S.ans[q.id].ok && S.ans[q.id].cf === 2);
  RUN = null;
  let note;
  if (pass && testout && S.st[id] !== 1) { addEv("st", id, { v: 1 }); note = `<p>Passed the test out, so this objective is now marked <b>Studied</b> and <b>Checked</b>.</p>`; }
  else if (pass) note = `<p>Checked. ${checkState(id).retained ? "Retained as well." : "Check again in a week to mark it Retained."}</p>`;
  else note = `<p>Not yet: ${Math.ceil(PASS_AT * all.length)} of ${all.length} needed. Read the explanations, go back over the ${DEEP[id] ? "lesson" : "refresher"} and retry.</p>`;
  app.innerHTML = `<h1>Check ${id}: ${pass ? "passed" : "not yet"}</h1>
  <div class="card ${pass ? "" : "hl"}"><div class="dom">${esc(o.title)}</div><div class="big">${right}<span class="muted" style="font-size:18px"> / ${all.length} right</span></div>
  ${note}${blind.length ? `<p class="small">Sure but wrong on ${blind.length} item${blind.length > 1 ? "s" : ""}: read those explanations twice.</p>` : ""}
  <details><summary class="small">Review the ${all.length} items</summary>${all.map(q => { const a = S.ans[q.id]; return `<p class="stem" style="font-size:16px;margin-top:12px">${esc(q.q)}</p><p><b>Answer:</b> ${esc(q.c[0])}</p>${a ? feedback(q, a) : ""}`; }).join("")}</details></div>
  <div class="row"><a class="btn pri" href="#obj/${id}">Back to objective ${id}</a><button class="btn" id="again">Retake the check</button><a class="btn" href="#session">Today's session</a></div>`;
  $("#again", app).onclick = () => go("#check/" + id);
}

function renderChapterDone(set) {
  const c = set.ch, all = set.all;
  const right = all.filter(q => S.ans[q.id] && S.ans[q.id].ok).length;
  const blind = [...new Set(all.filter(q => S.ans[q.id] && !S.ans[q.id].ok && S.ans[q.id].cf === 2).map(q => q.obj))].sort(cmpObj);
  RUN = null;
  app.innerHTML = `<h1>Chapter ${c.n} check</h1>
  <div class="card"><div class="dom">${esc(c.title)}</div><div class="big">${right}<span class="muted" style="font-size:18px"> / ${all.length} right</span></div>
  ${blind.length ? `<p>Blind spots (sure, but wrong): ${blind.map(id => `<a href="#obj/${id}">${id}</a>`).join(", ")}</p>` : `<p class="muted">No blind spots in this chapter.</p>`}
  <p class="small muted">These answers replace your earlier ones, so each objective's placement now reflects this check.</p>
  <ul class="olist">${c.objs.slice().sort(cmpObj).map(id => objRow(OBJ[id])).join("")}</ul></div>
  <div class="row">${S.ch[c.n] === 1 ? "" : `<button class="btn pri" id="heard">Mark chapter listened</button>`}<a class="btn" href="#listen">Back to Listen</a><button class="btn" id="again">Quiz again</button></div>`;
  const heard = $("#heard", app); if (heard) heard.onclick = () => { addEv("ch", String(c.n), { v: 1 }); location.hash = "#listen"; };
  $("#again", app).onclick = () => { renderDiag("ch" + c.n); window.scrollTo(0, 0); };
}

/* ---------- Drills: my misses, mixed set ---------- */
const missList = () => Object.keys(S.miss).filter(id => QUESTION[id] && QUESTION[id].set !== "mock");
// Oldest misses first, and anything already replayed today goes to the back.
function missItems() {
  const today = dayKey(), late = id => (dayKey(S.seen[id]) === today ? 1 : 0);
  return missList().sort((a, b) => late(a) - late(b) || S.miss[a].at - S.miss[b].at).slice(0, DRILL_N).map(id => QUESTION[id]);
}
const studied = () => OBJS.filter(o => S.st[o.id] === 1);
// Only questions already met once, so a drill never uses up a fresh diagnostic or check item.
const mixedFor = id => PRACTICE.filter(q => q.obj === id && S.seen[q.id]);
const mixedReady = () => studied().filter(o => mixedFor(o.id).length);
function mixedItems() {
  const groups = shuffle(mixedReady()).map(o => shuffle(mixedFor(o.id)).sort((a, b) => S.seen[a.id] - S.seen[b.id]));
  if (groups.length < 2) return [];
  const out = [];
  for (let r = 0; out.length < DRILL_N && groups.some(g => g[r]); r++) for (const g of groups) if (g[r] && out.length < DRILL_N) out.push(g[r]);
  return out;
}
function mixedLock() {
  const st = studied();
  if (mixedReady().length >= 2) return "";
  const thin = st.find(o => !mixedFor(o.id).length);
  if (st.length >= 2 && thin) return `Take the check on <a href="#check/${thin.id}">${thin.id}</a> first, so there are questions to mix.`;
  const nx = (queue()[0] || {}).o;
  return `Unlocks at two Studied objectives (${Math.min(st.length, 2)} of 2).${nx ? ` Next: <a href="#obj/${nx.id}">${nx.id} ${esc(nx.title)}</a>, then tap Mark studied.` : ""}`;
}
function renderDrillDone(set) {
  const log = RUN.log, n = log.length, right = log.filter(x => x.ok).length, miss = set.key === "miss";
  const cleared = log.filter(x => !S.miss[x.id]).length, left = missList().length;
  RUN = null;
  app.innerHTML = `<h1>${set.label}: ${right === n ? "all right ✓" : "done"}</h1>
  <div class="card"><div class="big">${right}<span class="muted" style="font-size:18px"> / ${n} right</span></div>
  ${miss ? `<p>${cleared ? `<b>${cleared} cleared ✓</b> ` : ""}${left ? `An item clears when you get it right, without guessing, on a later day than the miss.` : "Your list is empty."}</p>` : `<p class="small muted">Anything missed or guessed here is now on your misses list. Placement and checks did not change.</p>`}
  <ul class="olist">${log.map(x => { const o = OBJ[QUESTION[x.id].obj]; return `<li><a href="#obj/${o.id}"><span class="pill ${x.ok ? "pl-strong" : "pl-weak"}">${x.ok ? "✓ Right" : "✗ Missed"}</span><span class="t">${o.id} ${esc(o.title)}</span><span class="small muted">${CF_LBL[x.cf]}</span></a></li>`; }).join("")}</ul></div>
  <div class="row">${!miss || left ? `<button class="btn pri" id="again">${miss ? "Replay my misses" : "Another mixed set"}</button>` : ""}<a class="btn" href="#drills">All drills</a><a class="btn" href="#home">Today</a></div>`;
  const again = $("#again", app); if (again) again.onclick = () => go(set.hash);
}
function drillRows() {
  const m = missList().length, lock = mixedLock(), sq = seqNext();
  return `<ul class="drills">
    <li><div class="grow"><b>Drill my misses</b><div class="small muted">${m ? "Questions you missed or guessed" : "Nothing missed or guessed right now"}</div></div>${m ? `<a class="btn pri" href="#misses">Start</a>` : ""}</li>
    ${sq ? `<li><div class="grow"><b>Sequence: ${esc(sq.seq.title)}</b><div class="small muted">Tap ${sq.seq.steps.length} steps in order · ${SEQ_MODE[sq.mode]}</div></div><a class="btn ${m ? "" : "pri"}" href="#seq/${sq.seq.id}/${sq.mode}">Start</a></li>` : ""}
    <li><div class="grow"><b>Mixed set</b><div class="small muted">${lock || "Up to ten questions from what you have studied, topic hidden"}</div></div>${lock ? "" : `<a class="btn" href="#mixed">Start</a>`}</li></ul>`;
}
const drillsCard = () => `<div class="card"><div class="spread"><h2 style="margin:0">Quick drills</h2><a class="small" href="#drills">All drills</a></div>${drillRows()}</div>`;
function renderDrills() {
  app.innerHTML = `<h1>Drills</h1><p class="muted small">A few minutes each. Answers here never change your placement or your checks.</p>
  <div class="card">${drillRows()}</div>
  <div class="card"><h2 style="margin-top:0">Sequences</h2><p class="small muted">Processes whose order the exam expects you to know. Learn shows a few steps, covers them, and you tap them back. Guided gives a clue for each step. From memory gives nothing.</p>
  ${SEQS.map(q => `<div class="obj"><div class="t">${esc(q.title)} <a class="small" href="#obj/${q.obj}">${q.obj}</a></div>
    <div class="modes">${MODES.map(m => { const b = seqBest(q.id, m); return `<a class="btn ${seqLevel(q.id) === m ? "pri" : ""}" href="#seq/${q.id}/${m}"><span>${SEQ_MODE[m]}<small>${b.clean != null ? `✓ clean in ${fmtSec(b.clean)}` : b.runs ? `${b.runs} run${b.runs > 1 ? "s" : ""}` : "not done yet"}</small></span></a>`; }).join("")}</div></div>`).join("")}</div>`;
}

/* ---------- Sequence drills ---------- */
// The run logic has no DOM in it, so tests can play a run directly.
const SEQS = typeof SEQUENCES !== "undefined" ? SEQUENCES : [];
const SEQ = Object.fromEntries(SEQS.map(q => [q.id, q]));
const SEQ_MODE = { learn: "Learn", guided: "Guided", memory: "From memory" }, MODES = Object.keys(SEQ_MODE);
const fmtSec = t => { const n = Math.round(t); return n < 60 ? n + " s" : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; };
function seqNew(seq, mode) {
  const ix = seq.steps.map((_, i) => i);
  let order = shuffle(ix);
  while (order.every((x, i) => x === i)) order = shuffle(ix);
  return { id: seq.id, mode, order, i: 0, n: ix.length, miss: ix.map(() => 0), hints: 0, t: 0, done: false };
}
// Learn goes in pieces of three or four steps: the index each piece starts at.
function seqPieces(n) { const p = Math.max(1, Math.round(n / 3)); return Array.from({ length: p }, (_, i) => Math.ceil(i * n / p)); }
function seqTap(run, ix) {
  if (run.done || ix < run.i) return "none";
  if (ix !== run.i) { run.miss[run.i]++; return "miss"; }
  run.i++; run.done = run.i === run.n;
  return "ok";
}
function seqSummary(run) {
  const bad = run.miss.filter(Boolean).length;
  return { id: run.id, mode: run.mode, v: 2, t: Math.round(run.t * 10) / 10, miss: run.miss.reduce((a, b) => a + b, 0), hints: run.hints, acc: (run.n - bad) / run.n, clean: !bad && !run.hints };
}
// Learn runs without v: 2 come from the first version, which left the names on screen. They do not count.
const seqAll = () => { const l = lsGet(SEQ_KEY, []); return Array.isArray(l) ? l.filter(r => r.mode !== "learn" || r.v === 2) : []; };
const seqRuns = (id, mode) => seqAll().filter(r => r.id === id && (!mode || r.mode === mode));
function seqBest(id, mode) { const l = seqRuns(id, mode), c = l.filter(r => r.clean).map(r => r.t); return { runs: l.length, clean: c.length ? Math.min(...c) : null }; }
// The level to try next: Learn once, then Guided until a clean run, then From memory.
function seqLevel(id) {
  if (!seqRuns(id).length) return "learn";
  return seqBest(id, "guided").clean == null && seqBest(id, "memory").clean == null ? "guided" : "memory";
}
// The sequence to offer: the first one not yet clean from memory, else the one run longest ago.
function seqNext() {
  const lastAt = q => Math.max(...seqRuns(q.id).map(r => r.at));
  const seq = SEQS.find(q => seqBest(q.id, "memory").clean == null) || SEQS.slice().sort((a, b) => lastAt(a) - lastAt(b))[0];
  return seq ? { seq, mode: seqLevel(seq.id) } : null;
}
let seqTimer = 0;
function renderSeq(seq, mode) {
  if (!SEQ_MODE[mode]) mode = seqLevel(seq.id);
  const run = seqNew(seq, mode), N = seq.steps;
  const learn = mode === "learn", ask = { learn: "", guided: "Read the clue, then tap the step it describes.", memory: "Tap the steps in order." }[mode];
  app.innerHTML = `<div class="qhead"><a href="#drills">Drills</a><span>${SEQ_MODE[mode]} · <span id="sqT">0 s</span></span></div>
  <h1>${esc(seq.title)}</h1>
  <div class="seqfb" id="sqFb" role="status">${ask}</div>
  <div class="seq"><ol class="slots">${N.map(x => `<li><span class="no"></span><div class="grow"><b class="nm">${learn ? esc(x.s) : ""}</b>${mode === "memory" ? "" : `<div class="clue">${esc(x.d)}</div>`}</div></li>`).join("")}</ol>
  <div class="tray">${learn ? `<button class="btn pri" id="sqCover">Cover them</button>` : ""}<div class="tiles">${run.order.map(ix => `<button class="tile" data-ix="${ix}">${esc(N[ix].s)}</button>`).join("")}</div>
  <div class="row" style="margin-top:10px"><button class="btn sm" id="sqHint">Hint</button><button class="btn sm" id="sqOver">Restart</button></div></div></div>
  <div id="sqEnd"></div>`;
  const slots = $$(".slots li", app), tiles = $$(".tile", app), fb = $("#sqFb", app);
  const say = (cls, msg) => { fb.className = "seqfb " + cls; fb.textContent = msg; };
  const flash = (el, cls) => {
    el.classList.remove("ok", "bad"); void el.offsetWidth; el.classList.add(cls);
    if (cls === "bad") { clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove("bad"), 900); }
  };
  const mark = () => slots.forEach((li, i) => { li.classList.toggle("cur", i === run.i); li.classList.toggle("done", i < run.i); });
  // On a phone the tiles are pinned at the bottom: keep the current step, and the one after it, above them.
  const tray = $(".tray", app), top = $("header").offsetHeight;
  fb.style.top = top + "px";
  let looking = false, end = run.n; // Learn: the piece on show runs from run.i up to end
  const keepInView = () => {
    const cur = slots[run.i]; if (!cur) return;
    const from = fb.getBoundingClientRect().bottom, to = getComputedStyle(tray).bottom === "0px" ? tray.getBoundingClientRect().top : innerHeight;
    const r = cur.getBoundingClientRect(), after = (slots[looking ? end - 1 : run.i + 1] || cur).getBoundingClientRect();
    if (r.top >= from && after.bottom <= to) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: r.top - top - fb.offsetHeight - (looking ? 8 : (to - from) / 4), behavior: calm ? "auto" : "smooth" });
  };
  const look = on => {
    looking = on;
    if (on) end = seqPieces(run.n).find(x => x > run.i) || run.n;
    slots.forEach((li, i) => li.classList.toggle("veil", i >= (on ? end : run.i)));
    tray.classList.toggle("looking", on);
    const span = `steps ${run.i + 1} to ${end}`;
    say(on && run.i ? "ok" : "", on ? `${run.i ? `✓ Steps 1 to ${run.i} placed. ` : ""}Look at ${span}, then cover them.` : `Tap ${span} in order.`);
    keepInView();
  };
  mark();
  if (learn) { look(true); $("#sqCover", app).onclick = () => look(false); }
  let last = Date.now();
  clearInterval(seqTimer);
  seqTimer = setInterval(() => {
    const now = Date.now(), el = $("#sqT", app);
    if (!document.hidden && !looking) run.t += Math.min(now - last, 1000) / 1000;
    last = now;
    if (el) el.textContent = fmtSec(run.t);
  }, 250);
  tiles.forEach(b => b.onclick = () => {
    const ix = Number(b.dataset.ix), at = run.i, res = seqTap(run, ix);
    if (res === "none") return;
    if (res === "miss") {
      flash(b, "bad"); flash(slots[at], "bad");
      if (learn) slots[at].classList.add("peek");
      say("bad", `✗ ${N[ix].s} comes later. ${mode === "memory" ? `What is step ${at + 1}?` : learn ? `Read the clue now showing for step ${at + 1}.` : `Look at step ${at + 1} again.`}`);
      return;
    }
    tiles.forEach(t => t.classList.remove("hint"));
    b.classList.add("used"); b.disabled = true;
    $(".nm", slots[at]).textContent = N[at].s;
    slots[at].classList.remove("veil", "peek");
    flash(slots[at], "ok");
    say("ok", `✓ Step ${at + 1}: ${N[at].s}`);
    mark();
    if (run.done) renderSeqDone(seq, run); else if (learn && run.i === end) look(true); else keepInView();
  });
  $("#sqHint", app).onclick = () => { run.hints++; tiles.find(t => Number(t.dataset.ix) === run.i).classList.add("hint"); say("", `Hint: step ${run.i + 1} is outlined.`); };
  $("#sqOver", app).onclick = () => renderSeq(seq, mode);
}
function renderSeqDone(seq, run) {
  clearInterval(seqTimer);
  const s = seqSummary(run), before = seqBest(seq.id, run.mode).clean, pb = s.clean && before != null && s.t < before;
  lsSet(SEQ_KEY, seqAll().concat(Object.assign({ at: Date.now() }, s)).slice(-500));
  const next = seqLevel(seq.id), up = MODES.indexOf(next) > MODES.indexOf(run.mode);
  const bad = seq.steps.filter((_, i) => run.miss[i]), many = (n, one, more) => `<div><b>${n}</b><span>${n === 1 ? one : more}</span></div>`;
  $(".tray", app).classList.add("hide");
  $("#sqFb", app).className = "seqfb " + (s.clean ? "ok" : "");
  $("#sqFb", app).textContent = s.clean ? `✓ Clean run${pb ? ", personal best" : ""}` : "All steps placed";
  $("#sqEnd", app).innerHTML = `<div class="card ${s.clean ? "hl" : ""}"><div class="stats"><div><b>${fmtSec(s.t)}</b><span>time</span></div><div><b>${pct(s.acc)}</b><span>right first time</span></div>${many(s.miss, "miss", "misses")}${many(s.hints, "hint", "hints")}</div>
    ${bad.length ? `<p><b>Work on:</b> ${bad.map(x => esc(x.s)).join(", ")}</p>` : ""}
    <p class="small muted">${esc(seq.note)} <a href="${SOURCES[seq.src].u}" target="_blank" rel="noopener">Source</a></p></div>
    <div class="row nextbar">${up ? `<a class="btn pri" href="#seq/${seq.id}/${next}">Next: ${SEQ_MODE[next]}</a>` : ""}<button class="btn ${up ? "" : "pri"}" id="sqAgain">Again</button><a class="btn" href="#drills">All drills</a></div>`;
  $("#sqAgain", app).onclick = () => { renderSeq(seq, run.mode); window.scrollTo(0, 0); };
  $("#sqEnd", app).scrollIntoView({ block: "nearest" });
}

/* ---------- The Five: the daily set of five items ---------- */
// While the diagnostic is unfinished: 3 of its questions, 1 miss, 1 card. After that: 3 cards, 2 misses.
// Short pools are filled from the others, then from questions already met in Studied objectives.
const FIVE_N = 5;
const CARD = Object.fromEntries(CARDS.concat(SPOTS).map(c => [c.id, c])); // a missed spot is asked again like a card
const cardOpen = c => { const p = place(c.obj).p; return S.st[c.obj] === 1 || p === "strong" || p === "rusty"; };
// One from each group in turn, so objectives mix.
function deal(groups) { const out = []; for (let r = 0; groups.some(g => r < g.length); r++) for (const g of groups) if (r < g.length) out.push(g[r]); return out; }
const byObj = list => Object.values(list.reduce((m, x) => { (m[x.obj] = m[x.obj] || []).push(x); return m; }, {}));
// Due cards, the oldest due first, then cards never seen. A scene spot joins only once it has been missed. A card is never offered before its due date.
function cardItems() {
  const today = dayKey(), open = deal(byObj(shuffle(CARDS.filter(cardOpen))));
  const due = open.concat(SPOTS.filter(c => S.scn[c.id] && S.scn[c.id].slip)).filter(c => S.card[c.id] && S.card[c.id].due <= today).sort((a, b) => S.card[a.id].due.localeCompare(S.card[b.id].due));
  return due.concat(open.filter(c => !S.card[c.id]));
}
const lastAt = (t, id) => (t === "c" ? (S.card[id] || {}).at : S.seen[id]) || 0;
function fiveItems() {
  const used = new Set(), it = (t, role) => x => ({ t, role, id: x.id, was: lastAt(t, x.id) });
  const pool = {
    diag: DIAG.filter(q => !S.ans[q.id]).map(it("q", "diag")),
    miss: missItems().map(it("q", "miss")),
    card: cardItems().map(it("c", "card")),
    fill: deal(shuffle(studied()).map(o => mixedFor(o.id).sort((a, b) => S.seen[a.id] - S.seen[b.id]))).map(it("q", "fill"))
  };
  const want = pool.diag.length ? { diag: 3, miss: 1, card: 1 } : { card: 3, miss: 2 };
  const got = {}, take = (k, n) => { for (const x of pool[k]) { if (n < 1) break; if (!used.has(x.id)) { used.add(x.id); (got[k] = got[k] || []).push(x); n--; } } };
  for (const k in want) take(k, want[k]);
  for (const k of [...Object.keys(want), "fill"]) take(k, FIVE_N - used.size);
  return deal(Object.values(got));
}
let FIVE = null, ENDED = null; // the set in progress, and the finished one whose end screen can be shown again
const saveFive = () => lsSet(FIVE_KEY, FIVE);
const dropFive = () => { FIVE = null; localStorage.removeItem(FIVE_KEY); };
function loadFive() {
  const f = lsGet(FIVE_KEY, null);
  const good = f && f.day === dayKey() && Array.isArray(f.list) && Array.isArray(f.log) && f.i <= f.list.length && f.list.every(x => (x.t === "c" ? CARD : QUESTION)[x.id]);
  if (f && !good) localStorage.removeItem(FIVE_KEY);
  return good ? f : null;
}
function newFive() {
  const list = fiveItems();
  FIVE = list.length ? { day: dayKey(), extra: !!S.day[dayKey()], i: 0, list, st: null, log: [] } : null;
  if (FIVE) saveFive();
  return FIVE;
}
function cardNew(c) {
  const ix = (c.ord || c.c).map((_, i) => i);
  let order = shuffle(ix);
  while (c.ord && order.every((x, i) => x === i)) order = shuffle(ix);
  return { order, open: !!c.ord, at: 0, slips: 0, pick: null, done: false, ok: false, dk: false, ev: "" };
}
// Another device answered it since this set was made.
const stale = x => lastAt(x.t, x.id) > x.was || (x.role === "diag" && !!S.ans[x.id]);
const answered = st => !!st && (st.done || st.phase === "fb");
// Makes the current item ready to show, passing over stale ones. False when the set has no item left.
function fiveReady() {
  if (!answered(FIVE.st)) while (FIVE.i < FIVE.list.length && stale(FIVE.list[FIVE.i])) { FIVE.list.splice(FIVE.i, 1); FIVE.st = null; }
  const x = FIVE.list[FIVE.i];
  if (!x) return false;
  if (!FIVE.st) FIVE.st = Object.assign(x.t === "c" ? cardNew(CARD[x.id]) : { order: shuffle([0, 1, 2, 3]), pick: null, phase: "pick", a: null, picked: 0 }, { shown: Date.now() });
  saveFive();
  return true;
}
// Today is done, by this device or another, and nothing here was answered yet.
const fiveMoot = f => !f.extra && !f.log.length && !!S.day[f.day];
// Something was done in this set: an answer, a pick, a reveal or a tapped step.
const touched = f => f.log.length > 0 || (!!f.st && (f.st.pick != null || f.st.at > 0 || f.st.slips > 0 || (!!f.st.open && !!CARD[(f.list[f.i] || {}).id] && !CARD[f.list[f.i].id].ord)));
const setHash = h => { try { history.replaceState(null, "", h); } catch (e) { location.hash = h; } };
function launch() {
  FIVE = EV.length ? loadFive() : null; ENDED = null;
  const go5 = !!EV.length && (S.day[dayKey()] ? !!FIVE && !fiveMoot(FIVE) && touched(FIVE) : !!FIVE || fiveItems().length > 0);
  if (go5) setHash("#five"); else if (location.hash === "#five") setHash("#home");
  bare = !go5 && !S.day[dayKey()];
  route();
}
let bare = false, dayShown = dayKey(); // bare: started with nothing to ask, so a first pull may still open the Five
function afterPull(changed) {
  flush();
  if (view === "five" && FIVE && fiveMoot(FIVE)) { dropFive(); setHash("#home"); route(); return; }
  if (!changed) return;
  if (bare && view === "home") launch();
  else if (["home", "map", "results", "baseline", "notes", "drills", "mocks"].includes(view)) route();
}
// A home-screen app often stays open overnight. Coming back to it on a new day counts as a launch,
// unless a set is still being worked through.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || dayShown === dayKey()) return;
  dayShown = dayKey();
  if (view === "home" || (view === "five" && !FIVE)) { launch(); if (SYNC) pull().then(afterPull); }
});
function goFive() { ENDED = null; if (!FIVE) FIVE = loadFive(); if (FIVE && fiveMoot(FIVE)) dropFive(); if (!FIVE) newFive(); go(FIVE ? "#five" : "#home"); }
function renderFive() {
  RUN = null;
  if (!FIVE && ENDED && ENDED.on === dayKey()) return fiveEnd();
  if (!FIVE) FIVE = loadFive();
  if (FIVE && fiveMoot(FIVE)) dropFive();
  if (!FIVE && !S.day[dayKey()]) newFive();
  if (FIVE && !fiveReady() && !FIVE.log.length) { dropFive(); if (newFive()) fiveReady(); } // every item was answered elsewhere
  if (!FIVE) { setHash("#home"); view = "home"; return renderHome(); }
  drawFive();
}
function drawFive() {
  const x = FIVE.list[FIVE.i];
  if (!x) return finishFive();
  const last = FIVE.i + 1 >= FIVE.list.length, st = FIVE.st, isCard = x.t === "c", obj = (isCard ? CARD : QUESTION)[x.id].obj;
  app.innerHTML = `<div class="five"><div class="qhead"><a href="#home">Today</a><span>${FIVE.i + 1} of ${FIVE.list.length}</span></div>
  <div class="bar" style="margin-bottom:12px"><i style="width:${pct(FIVE.i / FIVE.list.length)}"></i></div>
  ${isCard ? cardHtml(CARD[x.id], st) : quizCard(QUESTION[x.id], st, x.role !== "diag")}
  ${answered(st) ? `<div class="row nextbar"><button class="btn pri" id="next">${last ? "Finish" : "Next"}</button><a class="btn" href="#obj/${obj}">Open ${obj}</a></div>` : ""}</div>`;
  if (isCard) bindCard(CARD[x.id], st);
  else bindQuiz(QUESTION[x.id], st, (pick, cf) => {
    // Only a diagnostic question with no answer yet counts toward placement.
    const ok = saveAnswer(QUESTION[x.id], st, pick, cf, x.role !== "diag" || !!S.ans[x.id]);
    fiveLog(x, ok);
  }, saveFive);
  if (answered(st)) $("#next", app).onclick = () => { FIVE.i++; FIVE.st = null; if (fiveReady()) drawFive(); else finishFive(); window.scrollTo(0, 0); };
}
function fiveLog(x, ok) {
  FIVE.log.push({ t: x.t, id: x.id, ok }); saveFive(); drawFive();
  const n = $("#next", app); if (n && n.focus) n.focus({ preventScroll: true });
}
function finishFive() {
  if (!FIVE.extra && !S.day[FIVE.day]) addEv("day", FIVE.day);
  ENDED = { log: FIVE.log, on: dayKey() }; dropFive(); fiveEnd();
}
function fiveEnd() {
  const log = ENDED.log, right = log.filter(x => x.ok).length;
  app.innerHTML = `<div class="five"><h1>Done for today ✓</h1><div class="card hl"><div class="big">${right}<span class="muted" style="font-size:18px"> / ${log.length} right</span></div>
  <ul class="olist">${log.map(x => { const o = OBJ[(x.t === "c" ? CARD : QUESTION)[x.id].obj]; return `<li><a href="#obj/${o.id}"><span class="pill ${x.ok ? "pl-strong" : "pl-weak"}">${x.ok ? "✓ Right" : "✗ Missed"}</span><span class="t">${o.id} ${esc(o.title)}</span></a></li>`; }).join("")}</ul></div>
  ${sceneCard()}
  <div class="row">${fiveItems().length ? `<button class="btn" id="fiveGo">Five more</button>` : ""}<a class="btn" href="#home">Today</a></div></div>`;
  const more = $("#fiveGo", app); if (more) more.onclick = goFive;
}
// The card at the top of Today.
function fiveCard() {
  if (!EV.length) return "";
  const f = FIVE || loadFive(), going = !!f && (f.log.length > 0 || !!f.st), any = going || fiveItems().length > 0;
  if (S.day[dayKey()]) return `<div class="card hl five" id="fiveBox"><div class="spread"><h2 style="margin:0">Done for today ✓</h2>${any ? `<button class="btn" id="fiveGo">Five more</button>` : ""}</div></div>`;
  return any ? `<div class="card hl five" id="fiveBox"><div class="spread"><div><h2 style="margin:0">Today's five</h2><p class="small muted" style="margin:2px 0 0">Five quick items, then you are done.</p></div><button class="btn pri" id="fiveGo">${going ? "Continue" : "Start"}</button></div></div>` : "";
}

/* ---------- Cards (content/cards.js), shown inside the Five ---------- */
// The question stands alone first. The options are added to the page only when asked for.
// Best-of-several questions: why the option picked (or the closest rival) ranks lower, with the rest one tap away.
function rivals(c, pick) {
  const first = pick || 1, line = ix => `<p class="rival"><b>${esc(c.c[ix])}</b>${esc(c.no[ix - 1])}</p>`;
  return `<div class="rivals"><div class="dom">${pick ? "Why your pick ranks lower" : "Why the closest rival ranks lower"}</div>${line(first)}
    <details><summary>Show why the other two rank lower</summary>${[1, 2, 3].filter(ix => ix !== first).map(line).join("")}</details></div>`;
}
function cardHtml(c, a) {
  const tries = `${a.slips} wrong tap${a.slips > 1 ? "s" : ""}: this one comes back tomorrow`;
  return `<div class="card">${c.scene && view === "five" ? `<div class="dom">From ${esc(SCENE[c.scene].title.toLowerCase())}</div>` : ""}<div class="stem ask">${esc(c.q)}</div>
  ${!a.open ? `<p class="muted small">Answer it in your head first.</p><button class="btn pri wide" id="show">Show the options</button>` :
    c.ord ? (a.done ? `<ol class="ordlist">${c.ord.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` :
      `<div class="tiles">${a.order.map(ix => `<button class="tile num ${ix < a.at ? "placed" : ""}" data-ix="${ix}" ${ix < a.at ? "disabled" : ""}>${ix < a.at ? `<i>${ix + 1}</i>` : ""}${esc(c.ord[ix])}</button>`).join("")}</div><p class="small muted" id="ordmsg" role="status">${a.at ? `${a.at} of ${c.ord.length} placed` : "Tap the first one."}</p>`) :
    `${c.no && !a.done ? `<p class="muted small">More than one of these makes sense. Pick the best.</p>` : ""}<div class="opts">${a.order.map(ix => `<button class="opt ${a.done ? (ix === 0 ? "right" : ix === a.pick ? "wrong" : "") + (ix === a.pick ? " hit" : "") : ""}" data-ix="${ix}" ${a.done ? "disabled" : ""}>${esc(c.c[ix])}</button>`).join("")}</div>`}
  ${!a.done ? `<button class="lnk tall" id="dk">I don't know this one</button>` : `<div class="fb ${a.ok ? "ok" : "bad"}"><b>${a.ok ? "Correct" : a.dk ? "Now you've seen it" : c.ord ? tries : "Not this time: this one comes back tomorrow"}</b><p class="why">${esc(c.why)}</p></div>${c.no ? rivals(c, a.pick) : ""}
    ${!a.ok && !a.dk ? whyRow(a.ev) : ""}`}
  </div>`;
}
// `on` says what to do after a change: the Five by default, or the scene the spot sits in.
function bindCard(c, a, on = { save: saveFive, draw: drawFive, end: ok => fiveLog({ t: "c", id: c.id }, ok) }) {
  if (a.done) { bindWhy(c.id, a.ev); return; }
  const end = ok => {
    a.done = a.open = true; a.ok = ok;
    a.ev = addEv(c.kind || "card", c.id, { ok: ok ? 1 : 0, x: { ms: msSince(a.shown) } }).id;
    on.end(ok);
  };
  const show = $("#show", app); if (show) show.onclick = () => { a.open = true; on.save(); on.draw(); };
  $("#dk", app).onclick = () => { a.dk = true; end(false); };
  $$(".opt", app).forEach(b => b.onclick = () => { a.pick = Number(b.dataset.ix); end(a.pick === 0); });
  $$(".tile", app).forEach(b => b.onclick = () => {
    const ix = Number(b.dataset.ix);
    if (ix !== a.at) {
      a.slips++; on.save();
      b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 900);
      $("#ordmsg", app).textContent = `${c.ord[ix]} comes later. ${a.at ? "What follows " + c.ord[a.at - 1] + "?" : "What comes first?"}`; return;
    }
    a.at++;
    if (a.at === c.ord.length) end(!a.slips); else { on.save(); on.draw(); }
  });
}
// Enter where no options are on screen; the quiz keys above cover the rest. If they took this press and
// drew the next item, it must not count again here.
document.addEventListener("keydown", e => {
  if (e.defaultPrevented || !["five", "scene"].includes(view) || $(".opts", app) || e.key !== "Enter" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target && e.target.closest && e.target.closest("a,button")) return;
  const b = $("#show", app) || $("#next", app);
  if (b) { e.preventDefault(); b.click(); }
});

/* ---------- Scenes (content/scenes.js): click through a story in any order ---------- */
// Which spots show depends only on what has been answered, so every device agrees.
function sceneOpen(s) { const on = new Set(s.start); for (const p of s.spots) if (S.scn[p.id]) for (const id of p.opens) on.add(id); return on; }
const begun = s => s.spots.some(p => S.scn[p.id]);
const linksLeft = s => s.links.filter(l => !S.link[l.id]);
const linksReady = s => linksLeft(s).filter(l => S.scn[l.a] && S.scn[l.b]); // both ends answered, not joined yet
const nLinks = n => n + (n === 1 ? " link" : " links");
const sceneDone = s => s.spots.every(p => S.scn[p.id]) && s.links.every(l => S.link[l.id]);
function sceneCard() {
  const s = SCENES.find(s => !sceneDone(s)); if (!s) return "";
  return `<div class="card" id="sceneBox"><div class="spread"><div class="grow"><h2 style="margin:0">${esc(s.title)}</h2><p class="small muted" style="margin:2px 0 0">${s.spots.every(p => S.scn[p.id]) ? `Every spot answered. ${nLinks(linksLeft(s).length)} between them still to find.` : begun(s) ? "Pick up anywhere you like." : "A story to click through, in any order."}</p></div><a class="btn" href="#scene/${s.id}">${begun(s) ? "Go back in" : "Look around"}</a></div></div>`;
}
function sceneFor(id) {
  return SCENES.filter(s => s.spots.some(p => p.obj === id)).map(s => `<div class="card"><div class="spread"><div class="grow"><b>See it in a scene</b><div class="small muted">${esc(s.title)}</div></div><a class="btn sm" href="#scene/${s.id}">Open the scene</a></div></div>`).join("");
}
let SC = null; // the scene on screen: the spot picked, its card, and a link being made (`pair`: no end chosen yet, `from`: the first end). Answers live in the log.
function renderScene(id) {
  RUN = null;
  if (!SC || SC.id !== id) SC = { id, pick: null, st: {}, pair: false, from: null, link: null, msg: "", fresh: [], hit: null };
  drawScene();
}
function drawScene() {
  const s = SCENE[SC.id], open = sceneOpen(s), at = p => `--c:${p.at[0]};--r:${p.at[1]};--pc:${p.ph[0]};--pr:${p.ph[1]}`;
  const line = (l, k) => { const [x1, y1, x2, y2] = [SPOT[l.a][k], SPOT[l.b][k]].flatMap(([c, r]) => [(c - 0.5) * 100, (r - 0.5) * 100]);
    return `<path class="${SC.link === l.id ? "hot" : ""}" d="M${x1} ${y1}Q${(x1 + x2) / 2 - (y2 - y1) * 0.22} ${(y1 + y2) / 2 + (x2 - x1) * 0.22} ${x2} ${y2}"/>`; };
  const lines = (k, w, h) => `<svg class="${k}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${s.links.filter(l => S.link[l.id]).map(l => line(l, k)).join("")}</svg>`;
  const ends = SC.link ? [LINK[SC.link].a, LINK[SC.link].b] : [];
  const spot = p => { const a = S.scn[p.id], cls = [a ? (a.ok ? "got" : "slip") : "new", p.id === SC.pick ? "on" : "", SC.from === p.id ? "from" : "", ends.includes(p.id) ? "end" : "", SC.fresh.includes(p.id) ? "fresh" : "", SC.hit === p.id ? "hit" : "", ((SC.from || SC.pair) && !a) || (SC.link && !ends.includes(p.id)) ? "off" : ""].filter(Boolean).join(" ");
    return `<button class="spot ${cls}" data-spot="${p.id}" style="${at(p)}" aria-pressed="${p.id === SC.pick}"><span>${esc(p.name)}</span>${a ? `<small>${a.ok ? "✓ Got it" : "↺ Coming back"}</small>` : ""}</button>`; };
  app.innerHTML = `<div class="scene five"><div class="qhead"><a href="#home">Today</a><span>${esc(s.title)}</span></div>
  <p class="intro">${esc(s.intro)}</p>
  ${linkBar(s)}
  <div class="stage"><div class="board" role="group" aria-label="${esc(s.title)}">${lines("at", 400, 300)}${lines("ph", 300, 400)}${s.spots.filter(p => open.has(p.id)).map(spot).join("")}</div>
  <div id="side" aria-live="polite">${sceneSide(s)}</div></div></div>`;
  SC.fresh = []; SC.hit = null;
  $$("[data-spot]", app).forEach(b => b.onclick = () => tapSpot(b.dataset.spot));
  $$("[data-go]", app).forEach(b => b.onclick = () => tapSpot(b.dataset.go));
  $$("[data-link]", app).forEach(b => b.onclick = () => { SC.link = b.dataset.link; SC.pick = null; SC.msg = ""; drawScene(); showSide(); });
  const p = SC.pick && SPOT[SC.pick], st = p && SC.st[p.id];
  if (st) bindCard(p, st, { save() {}, draw: () => { drawScene(); showSide(); }, end: () => {
    const now = sceneOpen(s); SC.fresh = [...now].filter(id => !open.has(id)); SC.hit = p.id; drawScene(); showSide();
  } });
  const j = $("#join", app); if (j) j.onclick = () => { SC.from = SC.pick; SC.link = null; SC.msg = ""; drawScene(); showBoard(); };
  const f = $("#pair", app); if (f) f.onclick = () => { SC.pair = true; SC.link = null; SC.msg = ""; drawScene(); showBoard(); };
  const x = $("#nojoin", app); if (x) x.onclick = () => { SC.from = null; SC.pair = false; SC.msg = ""; drawScene(); };
}
// Links are easy to miss, so once two answers connect the scene says so above the board, with a clue.
function linkBar(s) {
  const left = linksLeft(s).length, ready = linksReady(s);
  if (!left || (!ready.length && left === s.links.length)) return "";
  const said = SC.msg ? `<br>${esc(SC.msg)}` : "";
  const count = `Links found: ${s.links.length - left} of ${s.links.length}`;
  if (SC.from || SC.pair) return `<div class="linkbar" role="status"><p><b>${SC.from ? `Now tap the spot that connects to ${esc(SPOT[SC.from].name)}.` : "Tap the first of the two spots."}</b>${ready.length ? ` Clue: ${esc(ready[0].hint)}` : ""}${said}</p><button class="btn" id="nojoin">Never mind</button></div>`;
  if (!ready.length) return `<div class="linkbar quiet"><p>${count}. Answer more spots to bring up the next one.${said}</p></div>`;
  return `<div class="linkbar"><p><b>Two of your answers connect.</b> Which two? Clue: ${esc(ready[0].hint)}<br><span class="small muted">${count}</span>${said}</p><button class="btn pri" id="pair">Link two spots</button></div>`;
}
function showBoard() { const e = $(".linkbar", app) || $(".board", app); if (e && e.scrollIntoView && matchMedia("(max-width: 759px)").matches) e.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
// On a phone the card sits under the board: bring it into view, but never scroll when it already is.
function showSide() { const e = $("#side", app); if (e && e.scrollIntoView && matchMedia("(max-width: 759px)").matches) e.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
function tapSpot(id) {
  if (SC.pair) {
    if (!S.scn[id]) SC.msg = "Open that one first, then link it."; else { SC.pair = false; SC.from = id; SC.msg = ""; }
    return drawScene();
  }
  if (SC.from) {
    const a = SC.from; SC.from = null;
    if (id !== a) {
      if (!S.scn[id]) { SC.from = a; SC.msg = "Open that one first, then link it."; return drawScene(); }
      const l = SCENE[SC.id].links.find(l => (l.a === a && l.b === id) || (l.a === id && l.b === a));
      if (l) { if (!S.link[l.id]) addEv("scn", l.id, { ok: 1 }); SC.link = l.id; SC.pick = null; SC.msg = ""; drawScene(); return showSide(); }
      SC.msg = "No link between those two.";
    }
    return drawScene();
  }
  SC.pick = id; SC.link = null; SC.msg = "";
  if (!S.scn[id] && !SC.st[id]) SC.st[id] = Object.assign(cardNew(SPOT[id]), { shown: Date.now() });
  drawScene(); showSide();
}
function sceneSide(s) {
  const answeredN = s.spots.filter(p => S.scn[p.id]).length, msg = SC.msg && !linkBar(s) ? `<p class="gapnote" role="status">${esc(SC.msg)}</p>` : "";
  if (SC.from || SC.pair) return linkBar(s) ? `<div class="card"><p style="margin:0">Linking: tap ${SC.from ? "the second spot" : "two spots"} on the board.</p></div>`
    : `<div class="card hl"><p style="margin:0 0 10px">Tap the spot you think connects to <b>${esc(SPOT[SC.from].name)}</b>.</p>${msg}<button class="btn" id="nojoin">Never mind</button></div>`;
  if (SC.link) { const l = LINK[SC.link]; return `<div class="card"><div class="dom">Linked</div><h2 style="margin:4px 0 6px">${esc(l.title)}</h2><p>${esc(l.text)}</p><div class="row">${[l.a, l.b].map(id => `<button class="btn" data-go="${id}">${esc(SPOT[id].name)}</button>`).join("")}</div></div>`; }
  if (!SC.pick) return `<div class="card"><p style="margin:0">${sceneDone(s) ? "You have been through all of this one. Tap anything to look again." : answeredN === s.spots.length ? `Every spot answered. ${nLinks(linksLeft(s).length)} still to find.` : answeredN ? "Tap anything that looks interesting." : "Start wherever you like. Each answer brings up more of the story."}</p></div>`;
  const p = SPOT[SC.pick], a = S.scn[p.id], st = SC.st[p.id], done = !!a;
  // Answered on this visit: the card with its options. Earlier, or on another device: the question and its answer.
  const body = st && (st.done || !done) ? cardHtml(p, st) : `<div class="card"><div class="stem ask">${esc(p.q)}</div><div class="fb ok"><b>${esc(p.c[0])}</b><p class="why">${esc(p.why)}</p></div>${p.no ? rivals(p) : ""}</div>`;
  if (!done) return msg + body;
  const mine = s.links.filter(l => l.a === p.id || l.b === p.id), found = mine.filter(l => S.link[l.id]), loose = mine.filter(l => !S.link[l.id] && S.scn[l.a] && S.scn[l.b]);
  const next = p.opens.filter(id => !S.scn[id]);
  return `${msg}${body}<div class="card more">${next.length ? `<div><div class="dom">Now on the board</div><div class="row" style="margin-top:6px">${next.map(id => `<button class="btn" data-go="${id}">${esc(SPOT[id].name)}</button>`).join("")}</div></div>` : ""}${found.map(l => `<button class="btn" data-link="${l.id}">⟷ ${esc(l.title)}</button>`).join("")}${loose.map(l => `<p class="loose"><b>This one connects to another answer.</b> Clue: ${esc(l.hint)}</p>`).join("")}
    <div class="row">${answeredN > 1 ? `<button class="btn ${loose.length ? "pri" : ""}" id="join">Link it to another spot</button>` : ""}<a class="btn" href="#obj/${p.obj}">Read objective ${p.obj}</a></div></div>`;
}

/* ---------- Mock exams (data/forms.js, questions/mock-d*.js) ---------- */
// The sitting in progress lives only in storage: every action reads it, changes it and writes it back, so two
// tabs, a reload and a closed page all see the same one. Its fields: id (its mockstart event), f and v (form and
// version), b (started at), a (one character per item passed: the option's place in the stored order, 0 is right),
// ord (the shuffle of every item), pick (the place on screen, until Next), ms (time used), at (last tick), p (pauses).
const MOCK_GAP = 6e4, MOCK_FULL = 0.9, MOCK_AGAIN = 60, READY = { full: 0.75, dom: 0.7, days: 30, least: 10, kept: 56 };
const form = id => FORMS.find(f => f.id === id);
const formIds = (f, v) => (f && f.vs[v]) || [];
const mockLoad = () => { const m = lsGet(MOCK_KEY, null); return m && formIds(form(m.f), m.v).length ? m : null; };
let mockOn = false, mockSeen = -1, mockId = "", mockPick = null, mockTicking = false; // the clock runs in this page; the item on screen, its sitting and the pick shown here; the ticker is set up
const mockLimit = m => form(m.f).min * 6e4;
const fmtClock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)), two = x => String(x).padStart(2, "0"); return `${Math.floor(t / 3600)}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`; };
const mockWhere = m => `Question ${m.a.length + 1} of ${formIds(form(m.f), m.v).length} · ${fmtClock(mockLimit(m) - m.ms)} on the clock${mockOn ? ", running" : ", paused"}`;

// The clock counts the time between ticks. A gap of over a minute means the device slept: it is a pause, not time used.
function mockTick() {
  if (!mockOn) return;
  const m = mockLoad();
  if (!m) return mockGone();
  const gap = Date.now() - m.at;
  if (gap >= 0 && gap < 900) return;
  if (gap > MOCK_GAP) m.p++; else m.ms += Math.max(0, gap);
  m.at = Date.now(); m.off = 0;
  if (m.ms >= mockLimit(m)) { m.ms = mockLimit(m); mockEnd(m, true); return; }
  lsSet(MOCK_KEY, m);
  const t = $("#mkT", app); if (t) t.textContent = fmtClock(mockLimit(m) - m.ms);
  if (view === "mock" && mockSeen >= 0 && (mockSeen !== m.a.length || mockId !== m.id)) drawMock(); // another tab went on
}
// Browsers slow the timers of a hidden tab to one a minute, which would look like sleep. A worker's timer is not slowed.
function mockTicker() {
  if (mockTicking) return;
  mockTicking = true; setInterval(mockTick, 1000);
  try { new Worker(URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 1000)"]))).onmessage = mockTick; } catch (e) { /* the page's own timer is enough */ }
}
// Ended or cleared in another tab.
function mockGone() {
  mockOn = false; mergeEv(); derive();
  if (view !== "mock" || mockSeen < 0) return;
  setHash(S.mock["mk" + mockId] ? "#mockres/mk" + mockId : "#mocks"); route();
}
window.addEventListener("pagehide", () => { if (!mockOn) return; mockTick(); const m = mockLoad(); if (m) { m.off = 1; lsSet(MOCK_KEY, m); } });
// Another tab saved something: the Mocks pages show what is unseen and what is ready, so they are drawn again.
window.addEventListener("storage", e => { if (e.key !== EV_KEY || mockOn || (view !== "mocks" && view !== "mock")) return; mergeEv(); derive(); route(); });
window.addEventListener("pageshow", e => { if (e.persisted && mockOn) { mockOn = false; if (view === "mock") route(); } });

function mockStart(f) {
  if (!mockLoad()) {
    const e = addEv("mockstart", f.id, { v: f.v });
    lsSet(MOCK_KEY, { id: e.id, f: f.id, v: f.v, b: e.at, a: "", ord: formIds(f, f.v).map(() => shuffle([0, 1, 2, 3]).join("")), pick: null, ms: 0, at: Date.now(), p: 0, off: 0 });
    mockOn = true; mockTicker();
  }
  setHash("#mock/run"); route();
}
// Writes the result once. Its id comes from the sitting, so ending it twice, or in two tabs, is still one event.
function mockEnd(m, out) {
  const id = "mk" + m.id;
  mergeEv();
  if (!EV.some(e => e.id === id)) addEv("mock", m.f, { id, x: { a: m.a.padEnd(formIds(form(m.f), m.v).length, "-"), v: m.v, s: m.id, b: m.b, m: Math.round(m.ms / 6e4), p: m.p, out: out ? 1 : 0 } });
  // The sitting goes only once its result is really stored. In a full browser the room it took may be enough; if not, it stays and can be ended again.
  const kept = () => { const l = lsGet(EV_KEY, []); return Array.isArray(l) && l.some(e => e && e.id === id); }, sit = localStorage.getItem(MOCK_KEY);
  localStorage.removeItem(MOCK_KEY); mockOn = false;
  if (!kept()) saveEv();
  const safe = kept();
  if (!safe && sit) try { localStorage.setItem(MOCK_KEY, sit); } catch (e) { /* the toast below says so */ }
  if (view === "mock") { setHash("#mockres/" + id); route(); } else { toast(!safe ? "The mock has ended, but this browser would not save the result. Export a backup from Settings." : out ? "Time is up. The mock has ended and its result is saved." : "The mock has ended."); if (view === "home" || view === "mocks") route(); }
}
function renderMockRun() {
  RUN = null;
  const m = mockLoad();
  if (!m) { setHash("#mocks"); view = "mocks"; return renderMocks(); }
  // Coming back to it. Unless another tab is running it right now, the page was closed in between: one pause.
  if (!mockOn) { if (m.off || Date.now() - m.at > 3000) m.p++; else m.ms += Math.max(0, Date.now() - m.at); m.at = Date.now(); m.off = 0; lsSet(MOCK_KEY, m); mockOn = true; mockTicker(); }
  drawMock();
}
// Options carry their place on screen and nothing else: the page never says which one is right.
function drawMock(ask) {
  const m = mockLoad(); if (!m) return mockGone();
  const f = form(m.f), ids = formIds(f, m.v), i = m.a.length, q = MOCKQ[ids[i]], last = i + 1 === ids.length;
  // Another tab may have picked something else on this item: this one keeps, and Next saves, the pick it shows.
  if (mockSeen !== i || mockId !== m.id) mockPick = m.pick;
  mockSeen = i; mockId = m.id;
  app.innerHTML = `<div class="five mock run"><div class="qhead"><span>${esc(f.title)} · <b>${i + 1} of ${ids.length}</b></span><span><b id="mkT">${fmtClock(mockLimit(m) - m.ms)}</b> left</span></div>
  <div class="bar"><i style="width:${pct(i / ids.length)}"></i></div>
  <div class="card"><div class="stem">${esc(q.q)}</div>
  <div class="opts">${Array.from(m.ord[i], (ix, n) => `<button class="opt ${mockPick === n ? "sel" : ""}" data-n="${n}" aria-pressed="${mockPick === n}">${esc(q.c[ix])}</button>`).join("")}</div></div>
  <div class="row nextbar">${ask ? mockAsk(i, ids.length) : `<button class="btn pri" id="next" ${mockPick == null ? "disabled" : ""}>${last ? "Finish" : "Next"}</button><button class="btn" id="mkEnd">End now</button>`}</div></div>`;
  $$(".opt", app).forEach(b => b.onclick = () => mockAct(i, x => {
    x.pick = mockPick = Number(b.dataset.n); lsSet(MOCK_KEY, x);
    $$(".opt", app).forEach(o => { o.classList.toggle("sel", o === b); o.setAttribute("aria-pressed", String(o === b)); });
    if (ask) drawMock(); else $("#next", app).disabled = false;
  }));
  if (ask) {
    $("#mkBack", app).onclick = () => mockAct(i, () => drawMock());
    $("#mkSure", app).onclick = () => { if (Date.now() - ask >= 500) mockAct(i, x => mockEnd(x, false)); };
    return;
  }
  $("#next", app).onclick = () => mockAct(i, x => {
    if (mockPick == null) return;
    x.a += x.ord[i][mockPick]; x.pick = null;
    if (x.a.length === ids.length) return mockEnd(x, false);
    lsSet(MOCK_KEY, x); drawMock(); window.scrollTo(0, 0);
  });
  $("#mkEnd", app).onclick = () => mockAct(i, () => drawMock(Date.now()));
}
// Runs an action on the sitting as it is now. If time ran out, or another tab went on, the tap was for something else.
function mockAct(i, fn) { mockTick(); if (!mockOn) return; const m = mockLoad(); if (!m) return mockGone(); if (m.a.length !== i || m.id !== mockId) return drawMock(); fn(m); }
// Ending early takes two taps on different buttons, and a double tap does not count as two.
const mockAsk = (i, n) => `<p class="mkask">End this mock? ${n - i} question${n - i === 1 ? "" : "s"} without an answer will count as wrong.${i / n < MOCK_FULL ? " With under 90% answered it will not count toward readiness." : ""} This form is used up either way.</p><button class="btn pri" id="mkBack">Keep going</button><button class="btn" id="mkSure">End the mock</button>`;

// A result worked out from its event. Null when it cannot be read, e.g. sat on a newer version of the site.
function mockScore(e) {
  const x = e && e.x, f = e && form(e.i), ids = x ? formIds(f, x.v) : [];
  if (!ids.length || typeof x.a !== "string" || x.a.length !== ids.length || !ids.every(id => MOCKQ[id])) return null;
  const items = ids.map((id, i) => ({ q: MOCKQ[id], n: i + 1, obj: MOCKQ[id].obj, dom: MOCKQ[id].obj.split(".")[0], pick: x.a[i] === "-" ? null : Number(x.a[i]), ok: x.a[i] === "0" }));
  const tally = key => { const o = {}; for (const it of items) { const t = o[it[key]] = o[it[key]] || { k: it[key], n: 0, right: 0 }; t.n++; if (it.ok) t.right++; } return Object.values(o); };
  const doms = tally("dom").sort((a, b) => a.k - b.k);
  const weak = tally("obj").filter(o => o.right < o.n).sort((a, b) => a.right / a.n - b.right / b.n || (b.n - b.right) - (a.n - a.right) || cmpObj(a.k, b.k)).slice(0, 3);
  return { e, f, items, n: items.length, right: items.filter(it => it.ok).length, answered: items.filter(it => it.pick != null).length, doms, weak, min: Number(x.m) || 0, pauses: Number(x.p) || 0, out: !!x.out };
}
const floorPct = (a, b) => Math.floor(100 * a / b + 1e-9) + "%"; // rounded down, so 74.9% never reads as 75%
// Every sitting of a form, on any device, oldest first. Only the earliest start is unseen. One counts toward readiness
// when it is unseen, or started 60 or more days after the form was last sat, and at least 90% was answered.
function sittings(fid) {
  const by = {};
  for (const e of S.sat) if (e.i === fid) by[e.id] = { id: e.id, at: e.at, end: null };
  for (const e of Object.values(S.mock)) if (e.i === fid && e.x) { const s = by[e.x.s] = by[e.x.s] || { id: e.x.s, at: Number(e.x.b) || e.at }; s.end = e; }
  const list = Object.values(by).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
  let sat = 0;
  list.forEach((s, i) => {
    s.unseen = i === 0; s.from = i ? addDays(sat, MOCK_AGAIN) : "";
    s.res = s.end ? mockScore(s.end) : null;
    s.counts = !!s.res && s.res.answered / s.res.n >= MOCK_FULL && (s.unseen || dayKey(s.at) >= s.from);
    sat = Math.max(sat, s.at, s.end ? s.end.at : 0);
  });
  return Object.assign(list, { next: list.length ? addDays(sat, MOCK_AGAIN) : "" }); // next: when a new sitting can count
}
const dayText = key => fmtDate(new Date(key + "T12:00:00").getTime());
function readiness() {
  const fulls = FORMS.filter(f => f.id.startsWith("full-")).map(f => { const l = sittings(f.id), s = l.filter(x => x.counts).pop() || null; return { f, s, next: l.next, ok: !!s && s.res.right / s.res.n >= READY.full }; });
  const since = Date.now() - READY.days * DAY, dom = Object.fromEntries(DOMAINS.map(d => [d.n, { d, n: 0, right: 0 }]));
  const add = (n, ok) => { dom[n].n++; if (ok) dom[n].right++; };
  for (const q of CHECK) { const a = S.first[q.id]; if (a && a.at >= since) add(q.obj.split(".")[0], a.ok); }
  for (const f of FORMS) { const s = sittings(f.id)[0]; if (s && s.counts && s.end.at >= since) for (const it of s.res.items) add(it.dom, it.ok); }
  const doms = Object.values(dom).map(x => Object.assign(x, { enough: x.n >= READY.least, ok: x.n >= READY.least && x.right / x.n >= READY.dom }));
  const kept = OBJS.filter(o => checkState(o.id).retained).length;
  const met = [fulls.length > 0 && fulls.every(x => x.ok), doms.every(x => x.ok), kept >= READY.kept];
  return { fulls, doms, kept, met, n: met.filter(Boolean).length, ready: met.every(Boolean) };
}
const readyWords = r => (r.ready ? "Ready to book: all 3 rules met." : `Not yet: ${r.n} of 3 readiness rules met.`);
const mockLine = () => (FORMS.length ? `<p class="mockline" id="mockLine"><a href="#mocks">Mock exams</a><span class="small muted">${readyWords(readiness())}</span></p>` : "");
const lockText = f => `Suggested once ${f.need} objectives are Studied. You have ${studied().length}.`;
// What to sit next: the half once 31 objectives are Studied, the fulls once 56 are.
function mockNext(r) {
  const n = studied().length, today = dayKey(), fulls = r.fulls.filter(x => !x.ok), half = FORMS.find(f => !f.id.startsWith("full-"));
  const open = fulls.find(x => !x.next && n >= x.f.need) || fulls.find(x => x.next && x.next <= today && n >= x.f.need);
  if (open) return { f: open.f, why: open.next ? "Enough time has passed for a repeat to count." : "You have studied enough for a full mock to tell you something." };
  const halfNew = half && !sittings(half.id).length;
  if (halfNew && n >= half.need) return { f: half, why: "You have studied enough for the half mock to tell you something. It leaves both full mocks unseen." };
  if (r.fulls.length && !fulls.length) return { why: "Both full mocks are at 75% or more. There is nothing more to sit." };
  const wait = fulls.filter(x => x.next).sort((a, b) => a.next.localeCompare(b.next))[0], full = r.fulls[0] && r.fulls[0].f;
  if (full && n < full.need) return { why: `${halfNew ? `Keep studying first. The half mock comes in once ${half.need} objectives are Studied, the full mocks once ${full.need} are.` : `The full mocks come next, once ${full.need} objectives are Studied.`} You have ${n}.` };
  return { why: wait ? `Nothing to sit right now. ${wait.f.title} can count again from ${dayText(wait.next)}.` : "" };
}
function renderMocks() {
  const r = readiness(), m = mockLoad(), nx = mockNext(r);
  const rule = (ok, ttl, body) => `<li class="${ok ? "met" : ""}"><div class="spread"><b>${ttl}</b><span class="mkmark">${ok ? "✓ Met" : "Not met"}</span></div>${body}</li>`;
  const fullLine = x => {
    const l = sittings(x.f.id), s = x.s;
    const now = s ? `${floorPct(s.res.right, s.res.n)} on ${fmtDate(s.at)}, ${s.unseen ? "unseen" : "repeat, may flatter you"}` : l.length ? "no sitting that counts" : "not sat yet";
    return `<p class="small">${esc(x.f.title)}: ${now}.${!x.ok && x.next ? ` ${x.next > dayKey() ? `A new sitting can count from ${dayText(x.next)}.` : "A new sitting can count now."}` : ""}</p>`;
  };
  const start = f => `<a class="btn ${nx.f === f && !m ? "pri" : ""}" href="#mock/${f.id}">${studied().length < f.need ? "Start anyway" : sittings(f.id).length ? "Sit again" : "Start"}</a>`;
  app.innerHTML = `<div class="five mock"><h1>Mock exams</h1>
  ${m ? `<div class="card hl" id="mkNext"><div class="dom">In progress</div><div class="spread"><div><h2 style="margin:4px 0 0">${esc(form(m.f).title)}</h2><p class="small muted">${mockWhere(m)}</p></div><a class="btn pri" href="#mock/run">Resume</a></div></div>`
    : `<div class="card" id="mkNext"><div class="dom">What to sit next</div>${nx.f ? `<h2 style="margin:4px 0 0">${esc(nx.f.title)}</h2>` : ""}<p>${esc(nx.why)}</p>${nx.f ? start(nx.f) : ""}</div>`}
  <div class="card ${r.ready ? "hl" : ""}" id="mkReady"><h2 style="margin-top:0">${r.ready ? "Ready to book" : `Not ready yet: ${r.n} of 3 rules met`}</h2>
  <ol class="rules">
    ${rule(r.met[0], "75% or more on both full mocks", r.fulls.map(fullLine).join(""))}
    ${rule(r.met[1], "70% or more in every domain, last 30 days", `<p class="small muted">First answers to check questions, and unseen mocks.</p><ul class="mkdoms">${r.doms.map(x => `<li><span>${x.ok ? "✓ " : ""}D${x.d.n} ${esc(x.d.short)}</span><span>${x.enough ? `${floorPct(x.right, x.n)} of ${x.n}` : `not enough answers yet (${x.n} of ${READY.least})`}</span></li>`).join("")}</ul>`)}
    ${rule(r.met[2], `${READY.kept} of ${OBJS.length} objectives Retained`, `<p class="small">${r.kept} so far. An objective is Retained when its check passes again a week or more later.</p>`)}
  </ol><p class="small muted">These are targets to reach before you book. They do not predict a pass.</p></div>
  ${FORMS.map(f => { const l = sittings(f.id), on = m && m.f === f.id;
    return `<div class="card" id="mk-${f.id}"><div class="spread"><div class="grow"><h2 style="margin:0">${esc(f.title)}</h2><p class="small muted">${formIds(f, f.v).length} questions, ${f.min} minutes. ${studied().length < f.need ? lockText(f) : ""}</p></div>${m ? "" : start(f)}</div>
    ${l.length ? `<ul class="olist">${l.slice().reverse().map(s => s.res ? `<li><a href="#mockres/${s.end.id}"><span class="t">${fmtDate(s.at)} · ${s.unseen ? "unseen" : "repeat"}${s.counts ? "" : ", does not count toward readiness"}</span><b>${floorPct(s.res.right, s.res.n)}</b></a></li>` : `<li><p class="small muted">${fmtDate(s.at)} · ${s.end ? "sat on a newer version of this site: reload to see it" : on && m.id === s.id ? "in progress" : "started, not finished on this device"}</p></li>`).join("")}</ul>` : ""}</div>`; }).join("")}
  <div class="row"><a class="btn" href="#home">Today</a></div></div>`;
}
function renderMockStart(f) {
  if (mockLoad()) { setHash("#mocks"); view = "mocks"; return renderMocks(); } // one at a time
  const n = formIds(f, f.v).length, l = sittings(f.id), early = studied().length < f.need, full = f.id.startsWith("full-");
  app.innerHTML = `<div class="five mock"><div class="qhead"><a href="#mocks">Mock exams</a></div><h1>${esc(f.title)}</h1>
  <div class="card"><p><b>${n} questions, ${f.min} minutes.</b> A fixed-length simulation, not the real adaptive exam.</p>
  <ul class="pts"><li>One question at a time, with no going back. An answer counts once you press Next.</li>
  <li>Nothing says right or wrong until the end. Then you get your score and a review of every question.</li>
  <li>The clock keeps running if you open another page or another tab. It stops only when this page is closed or the device sleeps, and the result says how many times that happened.</li>
  <li>When time runs out the mock ends, and questions without an answer count as wrong.</li>
  <li>${l.length ? `You have started this form before, so this sitting is a repeat.${l.next > dayKey() ? ` It will not count toward readiness: a repeat can count from ${dayText(l.next)}.` : " It can count toward readiness, marked as a repeat."}` : "Starting uses up the unseen attempt at this form, even if you stop early."}</li></ul>
  ${early && !l.length ? `<div class="gapnote">${lockText(f)}${full ? " A full mock can only be unseen once, so an early sitting spends it." : ""}</div>` : ""}</div>
  <div class="row nextbar"><button class="btn pri" id="mkGo">${early ? "Start anyway" : "Start the mock"}</button><a class="btn" href="#mocks">Not now</a></div></div>`;
  $("#mkGo", app).onclick = () => mockStart(f);
}
let MKF = { id: "", f: "missed" }; // which questions the review shows
function renderMockRes(id) {
  const r = mockScore(S.mock[id]);
  if (!r) { app.innerHTML = `<div class="five mock"><h1>Mock result</h1><div class="card"><p>${S.mock[id] ? "This result was sat on a newer version of the site. Reload the page to see it." : "That result is not on this device. If it was sat on another one, sync first."}</p><a class="btn" href="#mocks">Mock exams</a></div></div>`; return; }
  if (MKF.id !== id) MKF = { id, f: "missed" };
  const s = sittings(r.f.id).find(x => x.end && x.end.id === id), miss = r.n - r.right, m = mockLoad(), cover = !!m && m.f === r.f.id;
  const early = r.answered < r.n && !r.out, tab = (k, t) => `<button class="btn ${MKF.f === k ? "on" : ""}" data-f="${k}" aria-pressed="${MKF.f === k}">${t}</button>`;
  app.innerHTML = `<div class="five mock"><div class="qhead"><a href="#mocks">Mock exams</a><span>${fmtDate(s.at)}</span></div><h1>${esc(r.f.title)}: result</h1>
  <div class="card hl"><div class="big" id="mkPct">${floorPct(r.right, r.n)}</div><p><b>${r.right} of ${r.n} right</b> · ${s.unseen ? "unseen" : "repeat, may flatter you"}</p>
  <p class="small">${r.min} of ${r.f.min} minutes used · paused ${r.pauses} time${r.pauses === 1 ? "" : "s"}${r.out ? " · <b>time ran out</b>" : early ? " · <b>ended early</b>" : ""}</p>
  ${r.answered < r.n ? `<p class="small">${r.n - r.answered} without an answer, counted as wrong.</p>` : ""}${s.counts ? "" : `<p class="small">Does not count toward readiness: ${r.answered / r.n < MOCK_FULL ? "fewer than 90% of the questions were answered" : `a repeat counts only when started 60 or more days after the last sitting (from ${dayText(s.from)})`}.</p>`}</div>
  <div class="grid2"><div class="card"><h2 style="margin-top:0">By domain</h2><ul class="mkdoms">${r.doms.map(d => `<li><span>D${d.k} ${esc(DOM[d.k].short)}</span><span><b>${floorPct(d.right, d.n)}</b> ${d.right} of ${d.n}</span></li>`).join("")}</ul></div>
  <div class="card"><h2 style="margin-top:0">Weakest objectives</h2>${r.weak.length ? `<ul class="olist">${r.weak.map(o => `<li><a href="#obj/${o.k}"><span class="t">${o.k} ${esc(OBJ[o.k].title)}</span><span>${o.right} of ${o.n}</span></a></li>`).join("")}</ul><p class="small muted">Each one opens its lesson.</p>` : `<p>No misses.</p>`}</div></div>
  <h2>Review</h2>${cover ? `<div class="card"><p>The review of this form opens again when the mock in progress has ended.</p></div>` : `<div class="row mkfilt">${tab("missed", `Missed (${miss})`)}${tab("all", `All (${r.n})`)}${r.doms.map(d => tab("d" + d.k, "D" + d.k)).join("")}</div><div id="mkList"></div>`}
  <div class="row"><a class="btn" href="#mocks">Mock exams</a><a class="btn" href="#home">Today</a></div></div>`;
  if (cover) return;
  const draw = () => { $("#mkList", app).innerHTML = r.items.filter(it => MKF.f === "all" || (MKF.f === "missed" ? !it.ok : "d" + it.dom === MKF.f)).map(mockReview).join("") || `<div class="card"><p>Nothing here.</p></div>`; };
  $$("[data-f]", app).forEach(b => b.onclick = () => { MKF.f = b.dataset.f; $$("[data-f]", app).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); draw(); });
  draw();
}
function mockReview(it) {
  const q = it.q;
  return `<div class="card mkrev" data-n="${it.n}"><div class="dom">Question ${it.n} · ${it.obj} ${esc(OBJ[it.obj].title)}</div><div class="stem">${esc(q.q)}</div>
  ${it.ok ? "" : it.pick == null ? `<p class="mkpick bad"><b>✗ No answer</b></p>` : `<p class="mkpick bad"><b>✗ Your pick:</b> ${esc(q.c[it.pick])}</p><p class="small"><b>Why it ranks lower:</b> ${esc(q.no[it.pick - 1])}</p>`}
  <p class="mkpick ok"><b>✓ ${it.ok ? "Your pick, and the right one" : "Right answer"}:</b> ${esc(q.c[0])}</p><p>${esc(q.why)}</p>
  ${q.best && !(it.pick > 0) ? `<p class="small"><b>Closest rival:</b> ${esc(q.c[1])} ${esc(q.no[0])}</p>` : ""}
  <a class="btn" href="#obj/${it.obj}">Open lesson ${it.obj}</a></div>`;
}

/* ---------- Pick up where you left off ---------- */
function lessonPlaces() {
  const m = lsGet(LEARN_KEY, {}), out = {};
  for (const id in m) if (DEEP[id] && m[id] && m[id].s > 0 && m[id].s < DEEP[id].length - 1 && Date.now() - m[id].at < LESSON_KEEP) out[id] = m[id];
  return out;
}
function savePlace(id, s) { const m = lessonPlaces(); m[id] = { s, at: Date.now() }; lsSet(LEARN_KEY, m); }
function resumeCard() {
  const rows = [], v = lsGet(RUN_KEY, null), run = v && savedRun(v.dom, v.fresh), mk = mockLoad();
  if (mk) rows.push({ ttl: form(mk.f).title, sub: mockWhere(mk), href: "#mock/run" });
  if (run) rows.push({ ttl: quizSet(run.dom).label, sub: `Question ${run.i + 1} of ${run.list.length}`, href: run.fresh });
  const m = lessonPlaces(), id = Object.keys(m).filter(id => S.st[id] !== 1).sort((a, b) => m[b].at - m[a].at)[0];
  if (id) rows.push({ ttl: `Lesson ${id} ${OBJ[id].title}`, sub: `Slide ${m[id].s + 1} of ${DEEP[id].length}`, href: "#obj/" + id });
  return rows.length ? `<div class="card hl${mk ? " mock" : ""}"><div class="dom">Pick up where you left off</div><ul class="drills">${rows.map(x => `<li><div class="grow"><b>${esc(x.ttl)}</b><div class="small muted">${x.sub}</div></div><a class="btn pri" href="${esc(x.href)}">Resume</a></li>`).join("")}</ul></div>` : "";
}

/* ---------- Listen (audiobook) ---------- */
function chapterRow(c) {
  const on = S.ch[c.n] === 1;
  const nq = DIAG.filter(q => c.objs.includes(q.obj)).length;
  return `<div class="chap"><div><span class="pill">Ch ${c.n}</span> <b>${esc(c.title)}</b> <span class="small muted">${fmtLen(c.len)}</span></div>
    <div class="cells chips">${c.objs.slice().sort(cmpObj).map(id => { const pl = place(id), g = gapsFor(id).length; return `<a class="cell ${pl.p}" href="#obj/${id}" title="${esc(id + " " + OBJ[id].title + ": " + PL[pl.p].label + (g ? ". Has 2024 topics the book may not cover" : ""))}">${id}${g ? "+" : ""}</a>`; }).join("")}</div>
    <div class="row"><button class="btn sm ${on ? "on" : ""}" data-ch="${c.n}">${on ? "Listened ✓" : "Mark listened"}</button>${nq ? `<a class="btn sm" href="#diag/ch${c.n}">Quiz me (${nq})</a>` : ""}</div></div>`;
}
function renderListen() {
  if (!HAS_BOOK) { app.innerHTML = `<h1>Listen</h1><div class="card"><p>The audiobook chapter map is not loaded.</p></div>`; return; }
  const todo = listenOrder(), done = BOOK_CH.filter(c => S.ch[c.n] === 1);
  const total = BOOK_CH.reduce((s, c) => s + secs(c.len), 0), left = todo.reduce((s, c) => s + secs(c.len), 0);
  app.innerHTML = `<h1>Listen</h1>
  <p class="muted small">${esc(BOOK.title)} (${esc(BOOK.by)}), the audiobook. It was written for the ${BOOK.outline} outline, so it covers nearly all of the 2024 one. Objectives marked + have topics the 2024 outline added, which the book may cover briefly or not at all; their objective pages list them.</p>
  <div class="grid2">
    <div class="card"><div class="dom">Chapters listened</div><div class="big">${done.length}<span class="muted" style="font-size:18px"> / ${BOOK_CH.length}</span></div>
      <div class="bar" style="margin-top:10px"><i style="width:${pct(done.length / BOOK_CH.length)}"></i></div><p class="small muted">${fmtLen(left)} left of ${fmtLen(total)}.</p></div>
    <div class="card"><div class="dom">How to use it</div><ol class="small" style="margin:6px 0 0;padding-left:18px">
      <li>Play the chapter at the top of the list: it covers the most exam weight where you are weakest.</li>
      <li>Afterwards tap <b>Quiz me</b>. The answers update your placement, so the order changes as you go.</li>
      <li>Tap <b>Mark listened</b>, then write the main points in your own words on the objective pages.</li></ol></div>
  </div>
  <div class="card"><h2 style="margin-top:0">Listen next</h2><p class="small muted">Squares are the chapter's objectives, coloured by your placement.</p>
    ${todo.length ? todo.map(chapterRow).join("") : `<p>Every chapter is marked listened.</p>`}</div>
  ${done.length ? `<div class="card"><h2 style="margin-top:0">Listened</h2>${done.map(chapterRow).join("")}</div>` : ""}
  <div class="legend">${Object.keys(PL).map(p => `<span><i style="background:var(--${p})"></i>${PL[p].label}</span>`).join("")}</div>
  <p class="small muted">The book's Introduction (${fmtLen(BOOK.intro)}) covers the exam itself and the book's assessment test. Optional.</p>`;
  $$("[data-ch]", app).forEach(b => b.onclick = () => { addEv("ch", b.dataset.ch, { v: S.ch[b.dataset.ch] === 1 ? 0 : 1 }); renderListen(); });
}
function listenCard(id) {
  const cs = chaptersFor(id), g = gapsFor(id);
  if (!cs.length) return "";
  return `<div class="card"><h2 style="margin-top:0">Listen</h2>
    ${cs.map(c => `<div class="spread" style="padding:6px 0;border-top:1px solid var(--line)"><span><b>Ch ${c.n}</b> ${esc(c.title)} <span class="small muted">${fmtLen(c.len)}${S.ch[c.n] === 1 ? " · listened ✓" : ""}</span></span><a class="btn sm" href="#diag/ch${c.n}">Quiz me</a></div>`).join("")}
    ${g.length ? `<div class="gapnote">${g[0] === "*" ? "This objective is new in the 2024 outline, so the 9th edition has no section for it. The chapter above is the closest material; the app's lesson will cover the rest." : `Added in the 2024 outline, so the book may cover these briefly or not at all (marked 2024 under Topics): ${g.map(esc).join("; ")}.`}</div>` : ""}</div>`;
}

/* ---------- Results ---------- */
function renderResults() {
  const split = weightedSplit();
  const q = queue();
  const blind = OBJS.filter(o => place(o.id).p === "blind");
  const b = baselineStatus();
  app.innerHTML = `<h1>Baseline results</h1>
  ${!b.diagDone ? `<p class="muted small">Diagnostic ${b.answered}/${DIAG.length} done. Cells marked ? are placed from your self-rating only.</p>` : ""}
  <div class="card"><h2 style="margin-top:0">By exam weight</h2>
    <div class="bar" style="display:flex;height:14px">${["strong", "rusty", "weak", "blind", "untested"].map(p => `<i style="width:${split[p]}%;background:var(--${p})"></i>`).join("")}</div>
    <div class="legend">${["strong", "rusty", "weak", "blind", "untested"].map(p => `<span><i style="background:var(--${p})"></i>${PL[p].label} ${Math.round(split[p])}%</span>`).join("")}</div>
    <p class="small muted">Share of the exam's weight in each state. Domain weights come from the ISC2 outline.</p></div>
  <div class="card"><h2 style="margin-top:0">Heat map</h2>
    <div class="heat">${DOMAINS.map(d => `<div class="dn">D${d.n} ${esc(d.short)}<small>${d.weight}%</small></div><div class="cells">${d.objectives.map(o => { const pl = place(o.id); return `<a class="cell ${pl.p}" href="#obj/${o.id}" title="${esc(o.id + " " + o.title + ": " + PL[pl.p].label)}">${o.id}${pl.tentative ? "?" : ""}</a>`; }).join("")}</div>`).join("")}</div>
    <div class="legend">${Object.keys(PL).map(p => `<span><i style="background:var(--${p})"></i>${PL[p].label}: ${PL[p].tier}</span>`).join("")}</div></div>
  ${blind.length ? `<div class="card hl"><h2 style="margin-top:0">Blind spots</h2><p class="small muted">You were sure, and ISC2 disagrees. These go first.</p><ul class="olist">${blind.map(o => objRow(o)).join("")}</ul></div>` : ""}
  <div class="card"><h2 style="margin-top:0">Your study order</h2><p class="small muted">Weakness times exam weight. Updates as you study.</p><ul class="olist">${q.slice(0, 12).map(({ o, pl }) => objRow(o, pl)).join("")}</ul><a class="small" href="#map">All objectives</a></div>
  <div class="row"><a class="btn" href="#rate/1">Review ratings</a><a class="btn" href="#baseline">Baseline</a></div>`;
}

/* ---------- Objectives tracker ---------- */
function renderMap() {
  const done = OBJS.filter(o => S.st[o.id] === 1).length;
  app.innerHTML = `<h1>Objectives</h1>
  <p class="muted small">${done} of ${OBJS.length} studied. Each row shows your placement and four steps: Studied, Explained in your words, Checked by a quiz, Retained a week later. Open one to read its refresher or lesson and take its check.</p>
  ${DOMAINS.map(d => { const n = d.objectives.filter(o => S.st[o.id] === 1).length; return `<div class="card"><div class="spread"><div><div class="dom">Domain ${d.n} · ${d.weight}%</div><h2 style="margin:2px 0 0">${esc(d.name)}</h2></div><span class="muted small">${n}/${d.objectives.length}</span></div>
    <div class="bar" style="margin:10px 0"><i style="width:${pct(n / d.objectives.length)}"></i></div>
    <ul class="olist">${d.objectives.map(o => objRow(o)).join("")}</ul></div>`; }).join("")}`;
}

/* ---------- Refresher and Deep tier ---------- */
let LEARN = { id: "", tier: "", slide: 0 };
function chooseTier(id, pl) {
  pl = pl || place(id);
  return DEEP[id] && (pl.p === "blind" || pl.p === "weak") ? "deep" : REFRESH[id] ? "refresher" : DEEP[id] ? "deep" : "";
}
function renderLearn(id) {
  const box = $("#learn", app); if (!box) return;
  const R = REFRESH[id], D = DEEP[id];
  if (!R && !D) { box.innerHTML = `<div class="card"><h2 style="margin-top:0">Lesson</h2><p class="small muted">The refresher for this objective is not written yet. Use the topics below and the sources at the bottom.</p></div>`; return; }
  const place0 = () => (lessonPlaces()[id] || { s: 0 }).s;
  if (LEARN.id !== id) LEARN = { id, tier: place0() ? "deep" : chooseTier(id), slide: place0() };
  if (LEARN.tier === "deep" && !D) LEARN.tier = "refresher";
  if (LEARN.tier === "refresher" && !R) LEARN.tier = "deep";
  const tabs = `<div class="row">${R ? `<button class="btn sm ${LEARN.tier === "refresher" ? "on" : ""}" data-tier="refresher">Refresher</button>` : ""}${D ? `<button class="btn sm ${LEARN.tier === "deep" ? "on" : ""}" data-tier="deep">Deep lesson (${D.length} slides)</button>` : ""}</div>`;
  const recall = lsGet(RECALL_KEY, false) === true;
  let body;
  if (LEARN.tier === "deep") {
    const n = D.length, i = Math.min(LEARN.slide, n - 1), sl = D[i];
    body = `<div class="bar" style="margin:12px 0 8px"><i style="width:${pct((i + 1) / n)}"></i></div>
      <div class="dom">Slide ${i + 1} of ${n}</div><h3 style="margin-top:4px;font-size:18px">${esc(sl.h)}</h3>
      <ul class="pts">${sl.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>${sl.ex ? `<div class="gapnote">${esc(sl.ex)}</div>` : ""}
      <div class="row" style="margin-top:12px"><button class="btn sm" id="sPrev" ${i ? "" : "disabled"}>Back</button><button class="btn sm pri" id="sNext" ${i < n - 1 ? "" : "disabled"}>Next slide</button>${i === n - 1 ? `<span class="small muted">End of the lesson. Take the check below.</span>` : ""}</div>`;
  } else {
    body = `<h3 style="font-size:16px">Key points</h3><ul class="pts">${R.key.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      <div class="gapnote"><b>The ISC2 lens.</b> ${esc(R.lens)}</div>
      <h3 style="font-size:16px">Traps</h3><ul class="pts">${R.traps.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      <div class="spread" style="margin-top:14px"><h3 style="font-size:16px;margin:0">Must memorise</h3><button class="btn sm ${recall ? "on" : ""}" id="recall" aria-pressed="${recall}">Recall mode: ${recall ? "on" : "off"}</button></div>
      ${recall ? `<p class="small muted">Say the rest of each line, then tap it to check.</p>` : ""}
      <ul class="pts memo">${R.memo.map((p, i) => recall ? `<li class="cov"><button class="cover" data-memo="${i}"><b>${esc(memoCue(p))}</b><span>tap to show</span></button></li>` : `<li>${esc(p)}</li>`).join("")}</ul>
      ${recall ? `<button class="btn sm" id="coverAll">Cover them again</button>` : ""}`;
  }
  box.innerHTML = `<div class="card"><div class="spread"><h2 style="margin:0">${LEARN.tier === "deep" ? "Deep lesson" : "Refresher"}</h2>${R && D ? tabs : ""}</div>${body}</div>`;
  $$("[data-tier]", box).forEach(b => b.onclick = () => { LEARN.tier = b.dataset.tier; LEARN.slide = place0(); renderLearn(id); });
  const rc = $("#recall", box), ca = $("#coverAll", box);
  if (rc) rc.onclick = () => { lsSet(RECALL_KEY, !recall); renderLearn(id); };
  if (ca) ca.onclick = () => renderLearn(id);
  $$(".cover", box).forEach(b => b.onclick = () => { const li = b.parentNode; li.className = ""; li.textContent = R.memo[Number(b.dataset.memo)]; });
  const pv = $("#sPrev", box), nx = $("#sNext", box);
  if (pv) pv.onclick = () => { LEARN.slide = Math.max(0, LEARN.slide - 1); savePlace(id, LEARN.slide); renderLearn(id); };
  if (nx) nx.onclick = () => { LEARN.slide++; savePlace(id, LEARN.slide); renderLearn(id); };
}
// What stays visible of a covered line: the term before the colon or equals sign, else its first three words.
function memoCue(p) {
  const at = [p.indexOf(": "), p.indexOf(" = ")].filter(i => i > 0).sort((a, b) => a - b)[0];
  const head = at ? p.slice(0, at) : "";
  return head && head.split(" ").length <= 6 ? head : p.split(" ").slice(0, 3).join(" ").replace(/[,;:.]$/, "") + "...";
}
function checkCard(id, pl) {
  const n = checkFor(id).length;
  if (!n) return "";
  const c = checkState(id), l = c.last, studied = S.st[id] === 1;
  const test = !studied && !c.checked && pl.p === "strong";
  return `<div class="card"><div class="spread"><h2 style="margin:0">${test ? "Test out" : "Check"} (${n} items)</h2><a class="btn sm pri" href="#check/${id}${test ? "/testout" : ""}">${l ? "Take it again" : test ? "Test out" : "Start the check"}</a></div>
    <p class="small muted">${test ? "Placed Strong, so skip the lesson if you can: pass " + Math.ceil(PASS_AT * n) + " of " + n + " and this objective counts as studied and checked." : "Pass with " + Math.ceil(PASS_AT * n) + " of " + n + " to mark it Checked. Check again a week later to mark it Retained."}${l ? ` Last: ${l.right}/${l.n} on ${fmtDate(l.at)}.` : ""}${c.due ? " <b>Recheck is due.</b>" : ""}</p></div>`;
}

/* ---------- Today's session ---------- */
const SESS_KEY = "cissp.session.v1";
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
function planSession(force) {
  let p = lsGet(SESS_KEY, null);
  if (!force && p && p.day === dayKey() && OBJ[p.obj]) return p;
  const due = OBJS.filter(o => checkState(o.id).due && checkFor(o.id).length).sort((a, b) => checkState(a.id).firstPass - checkState(b.id).firstPass)[0];
  const q = queue();
  const known = q.filter(x => checkFor(x.o.id).length), next = (known.find(x => x.pl.p === "blind" || x.pl.p === "weak") || known[0] || q[0] || {}).o;
  p = { day: dayKey(), re: due ? due.id : "", obj: next ? next.id : (due ? due.id : OBJS[0].id) };
  lsSet(SESS_KEY, p); return p;
}
function sessionSteps(p) {
  const t0 = dayStart(), steps = [];
  const att = id => (S.att[id] || []).filter(a => a.at >= t0).pop();
  if (p.re) { const a = att(p.re); steps.push({ ttl: `Recheck ${p.re}`, sub: "Check it again to lock it in (a week or more since it passed).", href: "#check/" + p.re, done: !!a, res: a && `${a.right}/${a.n}`, min: 4 }); }
  const o = OBJ[p.obj], hasChk = checkFor(p.obj).length;
  steps.push({ ttl: `${S.st[p.obj] === 1 ? "Reread" : "Learn"} ${p.obj} ${o.title}`, sub: `${PL[place(p.obj).p].label}: ${chooseTier(p.obj) === "deep" ? "the Deep lesson" : "the refresher"}, then tick Mark studied.`, href: "#obj/" + p.obj, done: S.st[p.obj] === 1, min: chooseTier(p.obj) === "deep" ? 12 : 6 });
  if (hasChk) { const a = att(p.obj); steps.push({ ttl: `Check ${p.obj}`, sub: `${checkFor(p.obj).length} items. Pass to mark it Checked.`, href: "#check/" + p.obj, done: !!a, res: a && `${a.right}/${a.n}`, min: 4 }); }
  return steps;
}
function sessionCard() {
  const p = planSession(), st = sessionSteps(p), done = st.filter(s => s.done).length, left = st.filter(s => !s.done).reduce((m, s) => m + s.min, 0);
  return `<div class="card hl"><div class="spread"><div><div class="dom">Today's session</div><h2 style="margin:2px 0 0">${done === st.length ? "Done for today" : "About " + left + " minutes"}</h2></div><a class="btn pri" href="#session">${done ? "Continue" : "Start"}</a></div>
    <p class="small muted" style="margin-bottom:0">${st.map(s => (s.done ? "✓ " : "") + esc(s.ttl)).join(" · ")}</p></div>`;
}
function renderSession() {
  const p = planSession(), st = sessionSteps(p);
  const firstOpen = st.findIndex(s => !s.done), all = firstOpen < 0;
  app.innerHTML = `<h1>Today's session</h1><p class="muted small">One sitting of about 15 to 20 minutes: a recheck if one is due, the next objective by weakness and exam weight, then its check. It stays the same all day; ask for a different one if it does not suit.</p>
  <div class="card"><ol class="steps">${st.map((s, i) => `<li class="${s.done ? "done" : ""}"><div class="grow"><a href="${s.href}"><b>${esc(s.ttl)}</b></a>${s.res ? ` <span class="pill">${s.res}</span>` : ""}<div class="small muted">${esc(s.sub)} <span>(about ${s.min} min)</span></div></div>${i === firstOpen ? `<a class="btn sm pri" href="${s.href}">Go</a>` : ""}</li>`).join("")}</ol></div>
  ${all ? `<div class="card"><p><b>That is today's session.</b> Another round, or stop here.</p></div>` : ""}
  <div class="row"><button class="btn" id="another">${all ? "Another session" : "Pick a different objective"}</button><a class="btn" href="#home">Back to Today</a></div>`;
  $("#another", app).onclick = () => {
    const cur = planSession(), q = queue().filter(x => x.o.id !== cur.obj && checkFor(x.o.id).length);
    const nx = q[0]; if (!nx) { toast("Nothing else queued."); return; }
    lsSet(SESS_KEY, { day: dayKey(), re: all ? "" : cur.re, obj: nx.o.id }); renderSession();
  };
}

/* ---------- One objective ---------- */
const NOTE_PROMPTS = [
  "Explain it to a new analyst in plain words.",
  "What would ISC2 say a manager does FIRST here?",
  "Where does your hands-on experience differ from the ISC2 answer?",
  "What must you memorise (lists, orders, definitions)?"
];
let noteTimer = 0;
function renderObj(id) {
  const o = OBJ[id], pl = place(id), r = S.rate[id];
  const dq = diagFor(id);
  const idx = OBJS.indexOf(o), prev = OBJS[idx - 1], next = OBJS[idx + 1];
  const note = (S.note[id] && S.note[id].t) || "";
  app.innerHTML = `<div class="qhead"><a href="#map">Objectives</a><span>${prev ? `<a href="#obj/${prev.id}">${prev.id}</a> · ` : ""}${next ? `<a href="#obj/${next.id}">${next.id}</a>` : ""}</span></div>
  <div class="dom">Domain ${o.d.n} · ${esc(o.d.name)}</div>
  <h1><span class="muted">${o.id}</span> ${esc(o.title)}</h1>
  <div class="row" style="margin:8px 0 4px">${pill(pl.p, pl.tentative)}<span class="small muted">Self-rating: ${r === undefined ? `<a href="#rate/${o.d.n}">not rated</a>` : RATE_LBL[r]} · Study tier: ${PL[pl.p].tier}</span></div>
  <p class="small muted">${esc(PL[pl.p].tip)}</p>
  <div class="card"><div class="spread"><h2 style="margin:0">Progress</h2><button class="btn sm ${S.st[id] === 1 ? "on" : ""}" id="studied">${S.st[id] === 1 ? "Studied ✓" : "Mark studied"}</button></div>
    <div class="state" style="margin-top:10px">${objStates(id).map(s => `<span class="${s.on ? "on" : ""}">${s.k}</span>`).join("")}</div></div>
  <div id="learn"></div>
  ${sceneFor(id)}
  ${checkCard(id, pl)}
  ${listenCard(id)}
  <div class="card"><h2 style="margin-top:0">Topics</h2><p class="small muted">Tick each one once you could explain it.</p>
    <ul class="checklist">${o.topics.map((t, i) => `<li><label><input type="checkbox" data-top="${id}#${i}" ${S.top[id + "#" + i] === 1 ? "checked" : ""}><span>${esc(t)}${gapsFor(id).includes(t) || gapsFor(id)[0] === "*" ? ` <span class="pill" title="Added in the 2024 outline; the 9th edition may not cover it">2024</span>` : ""}</span></label></li>`).join("")}</ul></div>
  <div class="card"><div class="spread"><h2 style="margin:0">In my words</h2><span class="saved" id="saved">${S.note[id] ? "Saved " + fmtDate(S.note[id].at) : ""}</span></div>
    <ul class="prompts">${NOTE_PROMPTS.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <textarea id="note" aria-label="In my words" placeholder="Write it the way you would say it.">${esc(note)}</textarea>
    <p class="small muted">Counts as Explained at 40 characters. Saves as you type${SYNC ? " and syncs to your Sheet" : " on this device"}.</p></div>
  ${dq.length ? `<div class="card"><h2 style="margin-top:0">Diagnostic questions</h2>${dq.map(q => { const a = S.ans[q.id]; return `<details style="margin:8px 0"><summary>${a ? (a.ok ? "Right" : "Missed") + " · " + CF_LBL[a.cf] : "Not answered"}: ${esc(q.q.length > 90 ? q.q.slice(0, 88) + "..." : q.q)}</summary>${a ? `<p class="stem" style="font-size:16px">${esc(q.q)}</p><p><b>Answer:</b> ${esc(q.c[0])}</p>${feedback(q, a)}` : `<p class="small"><a href="#diag/${o.d.n}">Answer it in the diagnostic</a> first.</p>`}</details>`; }).join("")}</div>` : ""}
  <div class="card"><h2 style="margin-top:0">Sources</h2><ul class="small" style="margin:4px 0;padding-left:18px">${["outline"].concat((REFRESH[id] && REFRESH[id].src) || []).filter(k => SOURCES[k]).map(k => `<li><a href="${SOURCES[k].u}" target="_blank" rel="noopener">${esc(SOURCES[k].t)}</a></li>`).join("")}</ul><p class="small muted">Free primary sources. The lessons here are original summaries, not copies.</p></div>`;
  renderLearn(id);
  $("#studied", app).onclick = () => { addEv("st", id, { v: S.st[id] === 1 ? 0 : 1 }); renderObj(id); };
  $$("[data-top]", app).forEach(cb => cb.onchange = () => addEv("top", cb.dataset.top, { v: cb.checked ? 1 : 0 }));
  const ta = $("#note", app);
  const save = () => { clearTimeout(noteTimer); const t = ta.value; if (t !== ((S.note[id] && S.note[id].t) || "")) { addEv("note", id, { t: t.slice(0, 5000) }); $("#saved", app).textContent = "Saved just now"; } };
  ta.oninput = () => { clearTimeout(noteTimer); $("#saved", app).textContent = "Typing..."; noteTimer = setTimeout(save, 1200); };
  ta.onblur = save;
}

/* ---------- Notebook ---------- */
function renderNotes() {
  const ids = OBJS.filter(o => S.note[o.id] && S.note[o.id].t.trim()).map(o => o.id);
  app.innerHTML = `<h1>Notebook</h1><p class="muted small">Everything you have written in your own words, by objective. ${ids.length} of ${OBJS.length} objectives have notes.</p>
  <div class="row" style="margin-bottom:8px"><input type="text" id="q" aria-label="Search your notes" placeholder="Search your notes" style="flex:1;min-width:200px"><button class="btn sm" id="md" ${ids.length ? "" : "disabled"}>Export as Markdown</button></div>
  <div id="list">${ids.length ? "" : `<div class="card"><p>No notes yet. Open an objective and write in "In my words".</p><a class="btn" href="#home">Study next</a></div>`}</div>`;
  const draw = f => {
    if (!ids.length) return;
    f = (f || "").toLowerCase();
    $("#list", app).innerHTML = DOMAINS.map(d => {
      const mine = d.objectives.filter(o => ids.includes(o.id) && (!f || (o.id + " " + o.title + " " + S.note[o.id].t).toLowerCase().includes(f)));
      return mine.length ? `<div class="card"><div class="dom">Domain ${d.n} · ${esc(d.name)}</div>${mine.map(o => `<h3><a href="#obj/${o.id}">${o.id} ${esc(o.title)}</a></h3><div class="note">${esc(S.note[o.id].t)}</div><p class="saved">${fmtDate(S.note[o.id].at)}</p>`).join("")}</div>` : "";
    }).join("") || `<p class="muted">No notes match.</p>`;
  };
  draw("");
  $("#q", app).oninput = e => draw(e.target.value);
  $("#md", app).onclick = () => download("cissp-notes.md", "# CISSP notes\n\n" + ids.map(id => `## ${id} ${OBJ[id].title}\n\n${S.note[id].t.trim()}\n`).join("\n"), "text/markdown");
}

/* ---------- Settings ---------- */
// What clearing would lose, read from storage: another open tab may have saved, synced or changed Sheets.
function clearNote() {
  mergeEv(); derive();
  const cfg = lsGet(SYNC_KEY, null), sent = new Set(cfg && lsGet(ACK_URL_KEY, "") === cfg.url ? lsGet(ACK_KEY, []) : []);
  const unsent = EV.filter(e => !sent.has(e.id)).length;
  return !cfg ? `Sync is off. Saved actions on this device: ${EV.length}. Clearing may lose them for good.`
    : unsent ? `Actions not confirmed in your Sheet: ${unsent} of ${EV.length}. Clearing may lose them for good.` : "Everything here is already in your Sheet.";
}
// `ask`: when Clear was first tapped. The question then takes the button's place.
function renderSettings(ask = 0) {
  const note = ask ? clearNote() : "";
  app.innerHTML = `<h1>Settings</h1>
  <div class="card"><h2 style="margin-top:0">Exam date</h2><p class="small muted">Drives the countdown and weekly pace on Today.</p>
    <div class="row"><input type="date" id="exam" value="${esc(S.exam)}" style="max-width:220px"><button class="btn sm" id="saveExam">Save</button></div></div>
  <div class="card"><h2 style="margin-top:0">Sync across devices</h2>
    ${SYNC ? `<p>Sync is <b>on</b> for this device. ${esc(syncMsg)}</p><div class="row"><button class="btn sm" id="pullNow">Sync now</button><button class="btn sm pri" id="pair">Connect another device</button><button class="btn sm" id="disc">Turn off on this device</button></div>${/^https:\/\/docs\.google\.com\/spreadsheets\//.test(S.sheet || "") ? `<p class="small" style="margin-top:.75rem"><a href="${esc(S.sheet)}" target="_blank" rel="noopener">Open my sync Sheet</a></p>` : ""}<div id="pairOut"></div>`
    : `<p class="small muted">Your progress and notes are saved in this browser only. To use the phone and the computer together, open your sync link once on each device, or paste it here. The sync link comes from your Sheet (see the README).</p>
      <div class="row"><input type="password" id="link" aria-label="Sync link" placeholder="Paste your sync link" style="flex:1;min-width:220px" autocomplete="off"><button class="btn sm pri" id="conn">Connect</button></div>`}
  </div>
  <div class="card"><h2 style="margin-top:0">Backup</h2><p class="small muted">${EV.length} saved actions on this device. A backup file holds your ratings, answers and notes.</p>
    <div class="row"><button class="btn sm" id="exp">Export backup</button><label class="btn sm">Import backup<input type="file" id="imp" accept=".json,application/json" hidden></label></div></div>
  <div class="card"><h2 style="margin-top:0">Start over on this device</h2><p class="small muted">Clears everything saved in this browser. Your Sheet keeps its copy; turning sync back on restores it.</p>
    ${ask ? `<p role="alert"><b>Clear this device?</b> ${note}</p>
    <div class="row"><button class="btn sm pri" id="wipeExp">Export backup</button><button class="btn sm" id="wipeNo">Keep everything</button><button class="btn sm" id="wipeSure">Yes, clear it</button></div>` : `<button class="btn sm" id="wipe">Clear this device</button>`}</div>
  <p class="small muted">Outline version ${OUTLINE.version}, effective ${OUTLINE.effective}. ISC2 replaces it on ${OUTLINE.supersededBy}. ${QUESTIONS.length} questions loaded.</p>`;
  $("#saveExam", app).onclick = () => { const v = $("#exam", app).value; if (v !== S.exam) addEv("cfg", "exam", { t: v }); toast(v ? "Exam date saved." : "Exam date cleared."); };
  if (SYNC) {
    $("#pullNow", app).onclick = async () => { await pull(); await flush(); renderSettings(); };
    $("#pair", app).onclick = async () => {
      const out = $("#pairOut", app);
      // The QR library (lib/qrcode.js, MIT) is loaded only when needed.
      if (typeof qrcode === "undefined") await new Promise(res => { const s = document.createElement("script"); s.src = "lib/qrcode.js?v=1"; s.onload = s.onerror = res; document.head.appendChild(s); });
      if (typeof qrcode === "undefined") { out.innerHTML = `<p class="small">Could not load the QR code. Try again.</p>`; return; }
      const link = location.href.split("#")[0] + "#sync=" + SYNC.url + "%7C" + SYNC.key;
      const q = qrcode(0, "L"); q.addData(link); q.make();
      out.innerHTML = `<div class="qr">${q.createSvgTag({ cellSize: 5, margin: 16, scalable: true })}</div>
        <p class="small">On the other device, point the camera at this code and open the link. Sync turns on by itself.</p>
        <p class="small muted">Keep it private: the code holds your sync key. If a device is lost, see the README (rotateKey).</p><button class="btn sm" id="pairHide">Hide</button>`;
      $("#pairHide", app).onclick = () => { out.innerHTML = ""; };
    };
    $("#disc", app).onclick = () => { SYNC = null; localStorage.removeItem(SYNC_KEY); setSync("local"); renderSettings(); };
  } else {
    $("#conn", app).onclick = async () => {
      const cfg = parseSyncLink($("#link", app).value);
      if (!cfg) { toast("That does not look like a sync link."); return; }
      const ok = await connect(cfg); toast(ok ? "Sync is on." : "Saved, but the Sheet did not answer."); renderSettings();
    };
  }
  const backup = () => download(`cissp-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: "cissp-prep", v: 1, events: EV }), "application/json");
  $("#exp", app).onclick = backup;
  $("#imp", app).onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); const have = evIds(); let n = 0;
      for (const ev of (j.events || [])) if (ev && ev.id && ev.k && !have.has(ev.id)) { EV.push(ev); n++; }
      saveEv(); derive(); scheduleFlush(); toast(`Imported ${n} actions.`); renderSettings();
    } catch (err) { toast("That file is not a backup from this app."); }
  };
  if (!ask) { $("#wipe", app).onclick = () => renderSettings(Date.now()); return; }
  $("#wipeExp", app).onclick = backup;
  $("#wipeNo", app).onclick = () => renderSettings();
  $("#wipeSure", app).onclick = () => {
    if (Date.now() - ask < 500) return; // a double tap is one tap
    if (clearNote() !== note) { renderSettings(Date.now()); return; } // the count changed since it was shown
    [EV_KEY, ACK_KEY, ACK_URL_KEY, SYNC_KEY, RUN_KEY, LEARN_KEY, RECALL_KEY, SEQ_KEY, FIVE_KEY, SEEN_KEY, API_KEY, REFUSED_KEY, MOCK_KEY].forEach(k => localStorage.removeItem(k));
    EV = []; ACKED = new Set(); SYNC = null; RUN = null; FIVE = null; ENDED = null; SC = null; API = 0; REFUSED = new Set(); LEARN = { id: "", tier: "", slide: 0 }; mockOn = false; derive(); setSync("local"); toast("Cleared."); location.hash = "#home";
  };
}

/* ---------- Start ---------- */
derive();
setSync("local");
// The first page shown: no address, or the #home that older home-screen icons open, means "start".
// Any later #home means Today.
if (/^#?(home|five)?$/.test(location.hash)) launch(); else route();
if (SYNC) { useSheet(); pull().then(afterPull); }

/* ---------- Offline copy (sw.js) ---------- */
// Lets the site open with no connection, e.g. on a plane. Progress made offline waits in this
// browser and goes to the Sheet once the connection is back. Opening the site with ?offline in
// the address saves a fresh copy now and shows a note that stays until clicked.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  if (/[?&]offline\b/.test(location.search)) {
    let shown = null;
    const note = (msg, ok) => {
      if (shown) shown.remove();
      const n = shown = document.createElement("div");
      n.textContent = msg + " (click to close)";
      n.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99;padding:12px 18px;border-radius:10px;font:600 15px system-ui,sans-serif;color:#fff;cursor:pointer;max-width:90vw;background:" + (ok ? "#1d7a46" : "#a3271c");
      n.tabIndex = 0; n.onkeydown = e => { if (e.key === "Enter" || e.key === "Escape") n.remove(); };
      n.onclick = () => n.remove(); document.body.appendChild(n);
    };
    note("Saving the offline copy...", true);
    navigator.serviceWorker.ready.then(reg => {
      const ch = new MessageChannel();
      ch.port1.onmessage = e => { note(e.data.ok ? "Offline copy saved (" + e.data.n + " files). Ready to study without wifi." : "Offline copy failed: " + e.data.err + ". Reload to try again.", e.data.ok); };
      reg.active.postMessage("save", [ch.port2]);
    });
  }
}
