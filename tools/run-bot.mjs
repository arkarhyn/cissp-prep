// Runs tools/uibot.js in headless Edge or Chrome with an empty profile, across page reloads.
//   node tools/run-bot.mjs [width height] [--stages | --mocks]     default: 1280 900, then 390 660
// The mock exam steps (tools/mockbot.mjs) run last, at 1280 x 760 and 390 x 660. One browser at a time.
// Prints what the bot reports and exits 1 on FAIL. Needs Node 22 or later; nothing to install.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXE = [process.env.BROWSER_EXE, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/chromium", "/usr/bin/google-chrome"].find(p => p && fs.existsSync(p));
// Over Remote Desktop the browser would report a touch screen. This makes it a mouse everywhere, which the 44 px check needs.
const MOUSE = "--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2";
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Opens the site at one size. `script` runs after every page load. Returns { ev, shot, close }.
export async function openSite({ width, height, script = "", hash = "", dark = true, base = pathToFileURL(path.join(root, "index.html")).href }) {
  if (!EXE) throw new Error("no Edge or Chrome found; set BROWSER_EXE");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cissp-bot-"));
  // --do-not-de-elevate: from an elevated session the browser otherwise restarts itself, and kill() misses the real one
  const proc = spawn(EXE, ["--headless=new", "--do-not-de-elevate", "--disable-gpu", "--no-first-run", MOUSE, "--hide-scrollbars", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank"], { stdio: "ignore" });
  const portFile = path.join(dir, "DevToolsActivePort");
  for (let i = 0; i < 100 && !(fs.existsSync(portFile) && fs.readFileSync(portFile, "utf8").includes("\n")); i++) await sleep(100);
  const port = fs.readFileSync(portFile, "utf8").split("\n")[0];
  const list = async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(t => t.type === "page");
  const first = (await list())[0];
  // One tab: its own connection, size and colours.
  const attach = async (page, hash) => {
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let n = 0; const wait = new Map();
  const cmd = (method, params = {}) => new Promise((res, rej) => { const id = ++n; wait.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  ws.onclose = () => { for (const w of wait.values()) w.rej(new Error("browser closed")); wait.clear(); };
  let loads = 0, broke = "";
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.rej(new Error(d.error.message)) : w.res(d.result); }
    else if (d.method === "Page.loadEventFired") { loads++; if (script) cmd("Runtime.evaluate", { expression: script }).then(r => { if (r.exceptionDetails) broke = (r.exceptionDetails.exception || {}).description || r.exceptionDetails.text; }).catch(() => {}); }
  };
  await cmd("Page.enable");
  await cmd("Emulation.setFocusEmulationEnabled", { enabled: true });
  await cmd("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await cmd("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  await cmd("Page.navigate", { url: base + hash });
  while (!loads) await sleep(50);
  return {
    cmd,
    broke: () => broke,
    ev: async code => (await cmd("Runtime.evaluate", { expression: code, returnByValue: true, awaitPromise: true })).result.value,
    reload: async () => { const l = loads; await cmd("Page.reload"); while (loads === l) await sleep(50); await sleep(100); },
    shot: async file => fs.writeFileSync(file, Buffer.from((await cmd("Page.captureScreenshot", { format: "png" })).data, "base64")),
    // A second tab of the same browser, so it shares storage.
    tab: async h => { const old = new Set((await list()).map(t => t.id)); await cmd("Target.createTarget", { url: "about:blank" }); let t; while (!(t = (await list()).find(x => !old.has(x.id)))) await sleep(50); return attach(t, h); },
    close: async () => { await cmd("Browser.close").catch(() => {}); await new Promise(r => (proc.exitCode === null ? proc.once("exit", r) : r())); for (let i = 0; i < 20; i++) { try { fs.rmSync(dir, { recursive: true, force: true }); break; } catch (e) { await sleep(200); } } }
  };
  };
  return attach(first, hash);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2).filter(x => !x.startsWith("--")).map(Number), sizes = a.length === 2 ? [a] : [[1280, 900], [390, 660]];
  const only = process.argv.includes("--stages") ? ["stages"] : ["steps", "stages"];
  const script = fs.readFileSync(path.join(root, "tools/uibot.js"), "utf8");
  const LIMIT = 60000;
  // Two halves that do not depend on each other: the single-page steps, and the stages that reload the page.
  const half = { steps: "window.BOT_PART = 'steps';\n", stages: "window.BOT_PART = 'stages';\n" };
  const one = async ([width, height, part]) => {
    const site = await openSite({ width, height, script: half[part] + script }), end = Date.now() + LIMIT;
    let title = "";
    while (Date.now() < end && !site.broke() && !/^(PASS|FAIL)/.test(title)) { await sleep(200); title = String(await site.ev("document.title").catch(() => "") || ""); }
    const text = /^(PASS|FAIL)/.test(title) ? await site.ev("document.body.innerText")
      : "FAIL " + (site.broke() || "no result in time, at stage " + await site.ev("sessionStorage.getItem('bot.stage')") + ", page: " + await site.ev("document.body.innerText.slice(0, 300)"));
    await Promise.race([site.close(), sleep(5000)]);
    console.log(`== ${width} x ${height}, ${part}, ${((Date.now() - end + LIMIT) / 1000).toFixed(0)} s\n${text}\n`);
    return text;
  };
  const out = [];
  if (!process.argv.includes("--mocks")) for (const z of sizes) for (const p of only) out.push(await one([...z, p])); // each has its own browser and profile
  if (!process.argv.includes("--stages")) { const { mockBot } = await import("./mockbot.mjs"); for (const z of a.length === 2 ? [a] : [[1280, 760], [390, 660]]) out.push(await mockBot(z, openSite)); }
  process.exit(out.every(t => /^PASS/.test(t)) ? 0 : 1);
}
