// Runs the real site scripts with a clock that can be moved, storage that survives a relaunch,
// a stand-in Sheet to sync with, and a page just real enough to click.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"?]+)/g)].map(([, src]) => new vm.Script(fs.readFileSync(path.join(root, src), "utf8"), { filename: src }));
const unesc = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function page() {
  let src = "", els = [];
  const make = (tag, attrs = {}, body = "") => {
    const cls = new Set((attrs.class || "").split(/\s+/).filter(Boolean));
    return {
      tag, attrs, cls, dataset: Object.fromEntries(Object.entries(attrs).filter(([k]) => k.startsWith("data-")).map(([k, v]) => [k.slice(5), v])),
      style: {}, disabled: "disabled" in attrs, textContent: body, focus() {}, remove() {}, appendChild() {}, scrollIntoView() {}, addEventListener() {}, setAttribute(k, v) { attrs[k] = v; }, closest: () => null, offsetHeight: 0,
      getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
      classList: { add: c => cls.add(c), remove: (...c) => c.forEach(x => cls.delete(x)), toggle: (c, on) => (on === undefined ? !cls.has(c) : on) ? cls.add(c) : cls.delete(c), contains: c => cls.has(c) },
      querySelector: () => make("x"), querySelectorAll: () => []
    };
  };
  // Simple selectors only: tag, #id, .class, [attr], [attr="value"], joined together. No descendants.
  const hit = (e, sel) => [...sel.matchAll(/([#.]?[\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/g)].every(([, a, k, v]) =>
    a ? (a[0] === "#" ? e.attrs.id === a.slice(1) : a[0] === "." ? e.cls.has(a.slice(1)) : e.tag === a) : k in e.attrs && (v === undefined || e.attrs[k] === v));
  const app = make("main", { id: "app" });
  Object.defineProperty(app, "innerHTML", {
    get: () => src,
    set: v => {
      src = v;
      els = [...v.matchAll(/<([a-z]\w*)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/?>([^<]*)/g)].map(([, tag, at, body]) => make(tag, Object.fromEntries([...at.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, k, x]) => [k, x === undefined ? "" : unesc(x)])), unesc(body)));
    }
  });
  Object.defineProperty(app, "textContent", { get: () => unesc(src.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ") });
  app.querySelectorAll = sel => (/\s/.test(sel) ? [] : els.filter(e => sel.split(",").some(x => hit(e, x))));
  app.querySelector = sel => app.querySelectorAll(sel)[0] || null;
  return { app, make };
}

export class World {
  constructor({ now = new Date(2026, 11, 28, 9).getTime(), events = [], store = {}, server = null } = {}) {
    this.now = now; this.server = server; this.mem = new Map(Object.entries(store).map(([k, v]) => [k, JSON.stringify(v)]));
    this.mem.set("cissp.ev.v1", JSON.stringify(events));
    this.sent = [];
  }
  get(k) { return this.mem.has(k) ? JSON.parse(this.mem.get(k)) : null; }
  get events() { return this.get("cissp.ev.v1"); }
  // A fresh load of the page. Whatever lived only in memory is gone.
  launch(hash = "") {
    const w = this, { app, make } = page(), on = {};
    class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(w.now); } static now() { return w.now; } }
    const listen = { addEventListener: (k, f) => { (on[k] = on[k] || []).push(f); } };
    const location = { hash, protocol: "file:", hostname: "", search: "", pathname: "/", href: "file:///" };
    const ctx = {
      console, crypto: globalThis.crypto, URL, Date: FakeDate, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, navigator: {}, scrollTo() {}, matchMedia: () => ({ matches: false }), location,
      history: { replaceState: (_, __, h) => { location.hash = h.includes("#") ? h.slice(h.indexOf("#")) : ""; } },
      localStorage: { getItem: k => (w.mem.has(k) ? w.mem.get(k) : null), setItem: (k, v) => w.mem.set(k, String(v)), removeItem: k => w.mem.delete(k) },
      fetch: async (url, o) => { await new Promise(r => setImmediate(r)); const s = w.sheets ? w.sheets[url.split("?")[0]] : w.server; if (!s) throw new Error("offline"); const j = o ? s.post(...(b => (w.sent.push(b.events), [b.events, b.key]))(JSON.parse(o.body))) : s.get(decodeURIComponent(/key=([^&]*)/.exec(url)[1])); return { json: async () => JSON.parse(JSON.stringify(j)) }; },
      document: { ...listen, body: make("body"), createElement: make, visibilityState: "visible", querySelector: s => (s === "#app" ? app : make("x")), querySelectorAll: () => [] }, ...listen
    };
    ctx.window = ctx; this.ctx = vm.createContext(ctx); this.app = app; this.on = on;
    // `extra`: more data files, loaded just before app.js (the made-up mock forms).
    if (this.extra) { for (const s of [...scripts.slice(0, -1), ...this.extra, scripts[scripts.length - 1]]) s.runInContext(ctx); this.lastHash = location.hash; return this; }
    for (const s of scripts) s.runInContext(ctx);
    this.lastHash = location.hash;
    return this;
  }
  run(code) { const out = vm.runInContext(`JSON.stringify(${code})`, this.ctx); return out === undefined ? undefined : JSON.parse(out); }
  async wait(code) { if (code) await vm.runInContext(code, this.ctx); for (let i = 0; i < 40; i++) await new Promise(r => setImmediate(r)); return this; }
  go(hash) { this.ctx.location.hash = this.lastHash = hash; vm.runInContext("route()", this.ctx); return this; }
  text() { return this.app.textContent; }
  has(sel) { return !!this.app.querySelector(sel); }
  click(sel) {
    const e = this.app.querySelector(sel);
    if (!e) throw new Error("nothing to click: " + sel + " in: " + this.text().slice(0, 200));
    if (e.disabled) throw new Error("disabled: " + sel);
    if (e.onclick) e.onclick(); else if (e.attrs.href) this.go(e.attrs.href);
    // go() inside the app only sets the address; a real browser then routes.
    if (this.lastHash !== this.ctx.location.hash) { this.lastHash = this.ctx.location.hash; vm.runInContext("route()", this.ctx); }
    return this;
  }
  view() { return this.run("view"); }
  item() { return this.run("FIVE && FIVE.list[FIVE.i]"); }
  // Answers the item on screen, right or wrong, up to but not including Next.
  answer(right = true, cf = 1) {
    const x = this.item();
    if (x.t === "q") return this.click(`.opt[data-ix="${right ? 0 : 1}"]`).click(`[data-cf="${cf}"]`);
    if (this.has("#show")) this.click("#show");
    if (this.has(".opt")) return this.click(`.opt[data-ix="${right ? 0 : 1}"]`);
    const n = this.run(`CARD["${x.id}"].ord.length`);
    if (!right) this.click('.tile[data-ix="1"]');
    for (let i = 0; i < n; i++) this.click(`.tile[data-ix="${i}"]`);
    return this;
  }
  finish(right = true, cf = 1) { while (this.run("!!FIVE")) this.answer(right, cf).click("#next"); return this; }
}
