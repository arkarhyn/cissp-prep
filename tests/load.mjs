// Runs the real site scripts in a stub page. run(code) evaluates in the same scope and returns plain data.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const DAY = 864e5;
const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function loadApp(events, store = {}, root = here) {
  const mem = new Map(Object.entries(store).map(([k, v]) => [k, JSON.stringify(v)]));
  mem.set("cissp.ev.v1", JSON.stringify(events));
  const el = () => ({ innerHTML: "", textContent: "", dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => el(), querySelectorAll: () => [] });
  const listen = { addEventListener() {} };
  const ctx = {
    console, crypto: globalThis.crypto, URL, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, navigator: {}, scrollTo() {},
    localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k) },
    location: { hash: "", protocol: "file:", hostname: "", search: "", pathname: "/", href: "file:///" },
    document: { ...listen, ...el(), body: el(), createElement: el, visibilityState: "visible" }, ...listen
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const [, src] of html.matchAll(/<script src="([^"?]+)/g)) vm.runInContext(fs.readFileSync(path.join(root, src), "utf8"), ctx, { filename: src });
  return { run: code => { const out = vm.runInContext(`JSON.stringify(${code})`, ctx); return out === undefined ? undefined : JSON.parse(out); } };
}
