// The mock exam steps of tools/run-bot.mjs. The site is served from this computer, so the offline copy (sw.js) works too.
// Steps on the made-up forms (tests/mock-fixture.js) sit whole exams and may be photographed. Steps on the real forms
// measure every item and report ids and numbers only, never a question's text.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
// `made`: put the made-up forms, and a clock the bot can move, in front of app.js.
function serve(made) {
  const sockets = new Set();
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, "http://localhost").pathname), f = path.join(root, u === "/" ? "index.html" : u);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    let body = fs.readFileSync(f);
    if (u === "/" && made) body = body.toString("utf8").replace('<script src="app.js', '<script src="tests/mock-fixture.js"></script>\n<script src="tools/botclock.js"></script>\n<script src="app.js');
    r.writeHead(200, { "Content-Type": TYPE[path.extname(f)] || "text/plain", "Cache-Control": "no-store" }); r.end(body);
  });
  s.on("connection", c => { sockets.add(c); c.on("close", () => sockets.delete(c)); });
  return new Promise(res => s.listen(0, "localhost", () => res({ base: `http://localhost:${s.address().port}/`, stop: () => new Promise(done => { s.close(done); sockets.forEach(c => c.destroy()); }) })));
}

// Runs in the page: small helpers for the steps below.
const HELP = `(() => {
  if (window.B) return;
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden"; };
  const rgb = c => { const m = c.match(/[\\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const back = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0.99) return c; } return [255, 255, 255, 1]; };
  window.B = {
    m: () => JSON.parse(localStorage.getItem("cissp.mock.v1")),
    pick: ix => { const m = B.m(); document.querySelector('.opt[data-n="' + m.ord[m.a.length].indexOf(String(ix)) + '"]').click(); },
    next: () => document.querySelector("#next").click(),
    // How many mock items have their stem or explanation on the page, as text or inside an attribute.
    leak: () => { const t = app.textContent, a = [...app.querySelectorAll("*")].flatMap(e => [...e.attributes].map(x => x.value)).join(" "); return Object.values(MOCKQ).filter(q => [q.q, q.why].some(s => t.includes(s) || a.includes(s))).length; },
    // What is wrong with the page as it stands: sideways scroll, small controls, weak contrast.
    faults: (contrast = true, root = "#app") => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push("scrolls sideways");
      for (const b of document.querySelectorAll(root + " button," + root + " a")) if (seen(b) && b.getBoundingClientRect().height < 43.99) out.push("control " + (b.id || b.className || b.tagName) + " is " + b.getBoundingClientRect().height.toFixed(1) + " px");
      if (contrast) for (const e of document.querySelectorAll(root + " *")) {
        if (!seen(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), b = lum(back(e).slice(0, 3)), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (k < 4.5) out.push("contrast " + k.toFixed(2) + " on " + e.tagName + "." + e.className);
      }
      return [...new Set(out)];
    },
    // One screen: the time, the stem, the options and Next are all in view without scrolling.
    oneScreen: () => { scrollTo(0, 0); const top = document.querySelector("header").getBoundingClientRect().bottom, q = document.querySelector(".qhead").getBoundingClientRect(), o = [...document.querySelectorAll(".opt")].pop().getBoundingClientRect(), n = document.querySelector("#next").getBoundingClientRect(); return q.top >= top - 0.5 && o.bottom <= n.top + 0.5 && n.bottom <= innerHeight + 0.5 ? "" : "last option ends at " + Math.round(o.bottom) + ", Next runs " + Math.round(n.top) + " to " + Math.round(n.bottom); }
  };
})()`;

export async function mockBot([width, height], openSite) {
  const log = [], t0 = Date.now(), need = (c, m) => { if (!c) throw new Error(step + ": " + m); };
  let step = "start", srv = null, site = null;
  const open = async (o = {}) => { srv = await serve(o.made !== false); site = await openSite({ width, height, script: HELP, base: srv.base, hash: o.hash || "", dark: o.dark !== false }); await sleep(300); };
  const shut = async () => { if (site) await site.close(); if (srv) await srv.stop(); site = srv = null; };
  const ev = async code => { const r = await site.cmd("Runtime.evaluate", { expression: code, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(step + ": " + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text)); return r.result.value; };
  const go = async h => { await ev(`location.hash = ${JSON.stringify(h)}, 1`); await sleep(60); };
  const click = async s => { need(await ev(`!!document.querySelector(${JSON.stringify(s)})`), "nothing to click: " + s); await ev(`document.querySelector(${JSON.stringify(s)}).click()`); await sleep(40); };
  const text = () => ev("app.innerHTML.replace(/<[^>]*>/g, ' ').replace(/\\s+/g, ' ')");
  const key = async (k, repeat = false) => { const c = k === "Enter" ? { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" } : { key: k, code: "Digit" + k, windowsVirtualKeyCode: 48 + Number(k), text: k }; await site.cmd("Input.dispatchKeyEvent", { type: "keyDown", autoRepeat: repeat, ...c }); if (!repeat) await sleep(20); };
  const up = async k => site.cmd("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k === "Enter" ? "Enter" : "Digit" + k, windowsVirtualKeyCode: k === "Enter" ? 13 : 48 + Number(k) });
  const shots = process.env.MOCK_SHOTS, shot = async name => { if (shots) await site.shot(path.join(shots, `${name}-${width}.png`)); };
  const fine = async where => { const f = await ev("B.faults()"); need(!f.length, where + ": " + f.slice(0, 5).join("; ")); };
  // Goes on from the item on screen to item `to`, by clicks, checking the page at every item.
  const sit = (to, ix) => ev(`(() => { const bad = [], pos = [0, 0, 0, 0];
    while (B.m() && B.m().a.length < ${to} - 1) { const m = B.m(), i = m.a.length, o = [...document.querySelectorAll(".opt")], q = MOCKQ[FORMS.find(f => f.id === m.f).vs[m.v][i]], html = document.querySelector("#app").innerHTML;
      pos[m.ord[i].indexOf("0")]++;
      const had = m.pick; // an item that was picked and then reopened still shows that pick
      if (o.length !== 4 || o.some((e, n) => e.className.trim() !== (n === had ? "opt sel" : "opt") || e.getAttributeNames().sort().join() !== "aria-pressed,class,data-n" || e.dataset.n !== String(n) || e.getAttribute("aria-pressed") !== String(n === had) || e.children.length || e.style.length)) bad.push(i + 1 + ": an option stands out");
      if (o.map(e => e.textContent).join("|") !== Array.from(m.ord[i], x => q.c[x]).join("|")) bad.push(i + 1 + ": not the shuffled options");
      if (html.includes(q.id) || html.includes(q.why) || q.no.some(x => html.includes(x)) || html.includes(OBJ[q.obj].title)) bad.push(i + 1 + ": the page tells");
      if (document.querySelector("#next").disabled !== (had == null)) bad.push(i + 1 + ": Next works without a pick");
      if (document.querySelector(".qhead b").textContent !== i + 1 + " of " + m.ord.length || !/^\\d:\\d\\d:\\d\\d$/.test(document.querySelector("#mkT").textContent)) bad.push(i + 1 + ": count or time missing");
      B.pick((${ix})(i)); if (document.querySelectorAll(".opt.sel").length !== 1 || /right|wrong|correct/.test([...document.querySelectorAll(".opt")].map(e => e.className).join())) bad.push(i + 1 + ": feedback after a pick"); B.next(); }
    return { bad, pos }; })()`);
  try {
    step = "the start screen"; await open();
    await ev(`(addEv("ans", "diag-1.1-a", { ok: 0, cf: 1, t: "1" }), 1)`); await go("#home"); { const h = await ev(`document.querySelector("#mockLine a").getBoundingClientRect().height`); need(h >= 43.99, "the line on Today is " + h + " px high"); }
    need(await ev(`document.querySelectorAll("#mockLine").length === 1 && document.querySelector("#mockLine span").textContent.split(" ").length <= 12`), "Today's line"); need(!/streak|overdue|backlog/i.test(await text()), "a streak or backlog on Today"); await ev(`document.querySelector("#mockLine").scrollIntoView({ block: "center" })`); await shot("today-line");
    await click("#mockLine a"); need(/Not ready yet: 0 of 3/.test(await text()) && /What to sit next/.test(await text()), "the Mocks page"); await fine("Mocks"); need(!/streak|overdue|backlog/i.test(await text()), "a streak or backlog"); await shot("mocks");
    await click('#mk-full-1 a.btn'); for (const re of [/125 questions, 180 minutes/, /no going back/i, /uses up the unseen attempt/, /fixed-length simulation, not the real adaptive exam/i, /Start anyway/]) need(re.test(await text()), "missing " + re); await fine("start screen"); await shot("start");
    need(await ev(`EV.filter(e => e.k === "mockstart").length`) === 0, "started too early");
    log.push("Today's line, Mocks and the start screen: rules, length, unseen warning, label, 44 px, contrast");

    step = "a full sitting"; await click("#mkGo"); need(await ev(`EV.filter(e => e.k === "mockstart").length`) === 1, "no mockstart"); await fine("first item"); await shot("exam");
    const keep = async (what, leave) => { // closes the page and comes back
      const look = () => ev(`(m => JSON.stringify([m.ord, m.a, m.pick, [...document.querySelectorAll(".opt")].map(e => e.textContent + e.className), document.querySelector(".qhead b").textContent]))(B.m())`);
      const was = await look(), p = await ev("B.m().p"), ms = await ev("B.m().ms"); await leave(); need(/of 125/.test(await text()), what + ": not on the exam");
      need(await look() === was, what + ": something changed"); need(await ev("B.m().p") === p + 1, what + ": pause count"); const now = await ev("B.m().ms"); need(now >= ms && now < ms + 6000, what + ": time jumped by " + (now - ms)); };
    await click('.opt[data-n="1"]'); await fine("a picked option");
    await keep("reload at item 1", () => site.reload());
    let r = await sit(60, "i => i % 4 === 3 ? 1 : 0"); need(!r.bad.length, r.bad.slice(0, 3).join("; ")); const pos = r.pos;
    step = "Back midway"; const at60 = await text(); await ev("history.back(), 1"); await sleep(150); need(!/of 125 /.test(await ev(`(document.querySelector(".run .qhead") || { textContent: "" }).textContent`)), "Back showed an exam item"); need(await ev("B.m().a.length") === 59, "Back changed the sitting");
    await ev("history.forward(), 1"); await sleep(150); need((await text()).replace(/\d:\d\d:\d\d/, "") === at60.replace(/\d:\d\d:\d\d/, ""), "item 60 did not come back");
    step = "reload at item 60, the Five between"; await click('.opt[data-n="2"]');
    await keep("item 60 by way of the Five and Today", async () => {
      await ev(`(history.replaceState(null, "", location.pathname), 1)`); await site.reload(); need(await ev("view") === "five", "opening the site did not go to the Five");
      await ev(`(() => { for (let g = 0; FIVE && g < 40; g++) { const s = x => document.querySelector(x); if (s("#next")) s("#next").click(); else s("#dk").click(); } })()`); need(/Done for today/.test(await text()), "the Five did not finish");
      await go("#home"); need(/Pick up where you left off Full mock 1 Question 60 of 125/.test(await text()), "no resume card"); await shot("today-paused"); await click('a[href="#mock/run"]'); });
    r = await sit(125, "i => i % 4 === 3 ? 1 : 0"); need(!r.bad.length, r.bad.slice(0, 3).join("; ")); r.pos.forEach((k, i) => { pos[i] += k; });
    need(pos.every(k => k >= 12), "the right option favours a place: " + pos);
    step = "reload at item 125"; await ev("(B.pick(0), 1)"); await keep("item 125 by way of Mocks", async () => { await ev(`(history.replaceState(null, "", "#mocks"), 1)`); await site.reload(); await click('#mkNext a[href="#mock/run"]'); });
    need(/Finish/.test(await ev(`document.querySelector("#next").textContent`)), "the last button"); await click("#next");
    // 31 of the first 124 wrong (every fourth), so 94 of 125, 75%.
    need(/75% 94 of 125 right · unseen/.test(await text()) && /paused 3 times/.test(await text()), "the result: " + (await text()).slice(0, 200)); need(await ev(`EV.filter(e => e.k === "mock").length === 1 && EV.filter(e => e.k === "ans" && /^mock/.test(e.i)).length === 0`), "events");
    log.push(`125 items sat by clicks, each page inspected; right option by place on screen ${pos.join(" ")}; Back midway; closed at 1, 60 (the Five between) and 125`);

    step = "held out"; const routes = await ev(`["#home","#five","#drills","#misses","#mixed","#baseline","#results","#map","#session","#listen","#notes","#settings","#mocks","#seq/incident/guided",...SCENES.map(s => "#scene/" + s.id),...DOMAINS.flatMap(d => ["#rate/" + d.n, "#diag/" + d.n]),...BOOK_CH.map(c => "#diag/ch" + c.n),...OBJS.flatMap(o => ["#obj/" + o.id, "#check/" + o.id])]`);
    await ev(`(["1.1","1.2"].forEach(id => { addEv("st", id, { v: 1 }); checkFor(id).forEach(q => addEv("ans", q.id, { ok: 0, cf: 2, t: "1" })); }), 1)`);
    const leaks = await ev(`(async () => { const out = []; let n = 0; for (const h of ${JSON.stringify(routes)}) { location.hash = h; await new Promise(r => setTimeout(r, 25)); for (let k = 0; k < 11; k++) { n++; if (/Made-up/.test(app.innerHTML) || B.leak()) { out.push(h); break; } const b = document.querySelector("#next") || document.querySelector("#dk"); if (!b || !/five|miss|mixed|check|diag/.test(h)) break; b.click(); } } return { out, n }; })()`);
    need(!leaks.out.length, "a mock item shows on " + leaks.out.slice(0, 5)); log.push(`held out: ${routes.length} other routes, ${leaks.n} screens, none holds a mock stem or explanation`);
    await shut();

    step = "time out and End now"; await open({ hash: "#mock/half-1" }); await click("#mkGo"); await sit(59, "() => 0"); await click("#mkEnd"); await fine("the end prompt"); await ev(`(document.querySelector("#mkSure").click(), document.querySelector("#mkSure") && document.querySelector("#mkSure").click(), 1)`); need(await ev("!!B.m()"), "a double tap ended it"); await click("#mkBack");
    await ev("(botSkip(50000), 1)"); await sleep(1300); const left = await ev("B.m().ms"); need(left > 50000 && left < 60000, "the clock did not take 50 s: " + left);
    await ev(`((m => { m.ms = 90 * 6e4 - 20000; localStorage.setItem("cissp.mock.v1", JSON.stringify(m)); })(B.m()), botSkip(21000), 1)`); await sleep(1500);
    need(/time ran out/.test(await text()) && /2 without an answer, counted as wrong/.test(await text()) && /96% 58 of 60 right/.test(await text()), "time out: " + (await text()).slice(0, 160)); await fine("a timed-out result");
    await go("#mock/full-1"); await click("#mkGo"); await sit(4, "() => 0"); await click("#mkEnd"); await sleep(600); await click("#mkSure"); need(/ended early/.test(await text()) && /Does not count toward readiness: fewer than 90%/.test(await text()), "End now");
    log.push("time running out ends it at once with the open items wrong; End now needs two deliberate taps and does not count under 90%");
    step = "keys"; await go("#mock/full-2"); await click("#mkGo"); await key("Enter"); await up("Enter"); need(await ev("B.m().a.length") === 0, "Enter skipped an item without a pick"); await key("3"); await up("3"); need(await ev("B.m().pick") === 2, "3 did not pick"); await key("Enter"); for (let i = 0; i < 25; i++) await key("Enter", true); await up("Enter"); need(await ev("B.m().a.length") === 1, "holding Enter went on too far");
    await click('.opt[data-n="0"]'); await ev(`(document.querySelector('.opt[data-n="0"]').focus(), 1)`); await key("Enter"); for (let i = 0; i < 25; i++) await key("Enter", true); await up("Enter"); need(await ev("B.m().a.length") === 2, "Enter on a tapped option"); for (const k of [1, 2, 3, 4]) { await key(String(k)); await up(String(k)); need(await ev("B.m().pick") === k - 1, "key " + k); }
    await ev(`(document.querySelector("#next").focus(), 1)`); await key("Enter"); for (let i = 0; i < 25; i++) await key("Enter", true); await up("Enter"); need(await ev("B.m().a.length") === 3, "holding Enter on Next");
    log.push("keys 1 to 4 pick, Enter goes on, holding Enter never skips");
    step = "two tabs"; await sit(125, "() => 0"); await click('.opt[data-n="0"]'); const two = await site.tab("#mock/run"); await sleep(400);
    need(/125 of 125/.test(await two.ev("app.textContent")), "the second tab"); const told = await ev("B.m().ord[124][0]"); await two.ev(`(document.querySelector('.opt[data-n="1"]').click(), 1)`); need(await ev("B.m().pick") === 1, "the second tab's pick"); await click("#next"); need((await ev(`EV.filter(e => e.k === "mock" && e.i === "full-2").pop().x.a`)).slice(-1) === told, "the first tab saved the other tab's pick"); await sleep(1500); need(/Full mock 2: result/.test(await two.ev("app.textContent")), "the second tab does not show the result");
    await two.ev(`(addEv("st", "1.3", { v: 1 }), 1)`); need(await two.ev(`JSON.parse(localStorage.getItem("cissp.ev.v1")).filter(e => e.k === "mock" && e.i === "full-2").length`) === 1, "the second tab erased the result"); log.push("two tabs: each saves the pick it shows, and the later write keeps the finished result");
    await shut();

    // The seeded attempt of tests/mocks.test.mjs, with the same hand-worked numbers.
    for (const dark of [true, false]) { step = "a seeded result, " + (dark ? "dark" : "light"); await open({ dark, hash: "#mocks" });
      await ev(`((a, at) => { [[8, 1], [0, 2], [49, 1], [52, 3], [55, "-"], [115, 1]].forEach(([i, v]) => { a[i] = v; }); addEv("mockstart", "full-1", { id: "seededstart1", at, v: 1 }); addEv("mock", "full-1", { id: "mkseededstart1", at: at + 846e4, x: { a: a.join(""), v: 1, s: "seededstart1", b: at, m: 141, p: 2, out: 0 } }); route(); })(Array(125).fill(0), Date.now() - 864e5)`);
      await fine("Mocks with a sitting"); if (dark) await shot("mocks-sat"); await click('a[href="#mockres/mkseededstart1"]'); const t = await text(); for (const s of ["95%", "119 of 125 right · unseen", "141 of 180 minutes used · paused 2 times", "90% 18 of 20", "81% 13 of 16", "92% 12 of 13", "Missed (6)"]) need(t.includes(s), "missing " + s);
      need(await ev(`[...document.querySelectorAll('.olist a[href^="#obj/"]')].map(a => a.getAttribute("href").slice(5)).join()`) === "1.9,4.1,1.1", "weakest three"); need(await ev(`[...document.querySelectorAll(".mkrev")].map(e => e.dataset.n).join()`) === "1,9,50,53,56,116", "missed list"); await fine("the result"); await shot(dark ? "result" : "result-light");
      await ev(`(document.querySelector("#mkList").scrollIntoView(), 1)`); await shot(dark ? "review" : "review-light"); await click('[data-f="d4"]'); need(await ev(`document.querySelectorAll(".mkrev").length`) === 16, "domain filter"); await fine("the review"); await click('[data-f="all"]'); need(await ev(`document.querySelectorAll(".mkrev").length`) === 125, "all"); await fine("the whole review");
      if (!dark) { await go("#mock/full-2"); await fine("start screen"); await click("#mkGo"); await fine("an item"); await click('.opt[data-n="0"]'); await fine("a picked item"); await click("#mkEnd"); await fine("the end prompt"); }
      if (dark) { await go("#mock/full-2"); await click("#mkGo"); }
      await go("#home"); need(await ev(`!!document.querySelector('.card.hl a[href="#mock/run"]')`), "no resume card on Today"); { const f = await ev(`B.faults(true, '.card:has(a[href="#mock/run"])').concat(B.faults(true, "#mockLine"))`); need(!f.length, "the mock on Today: " + f.join("; ")); }
      await shut(); }
    log.push("seeded result: every number as worked out by hand, filters, contrast at least 4.5:1 in dark and light");

    step = "offline"; await open({ made: false, hash: "#mocks" }); const saved = await ev(`navigator.serviceWorker.ready.then(async () => { for (let i = 0; i < 100; i++) { const c = await caches.open("cissp-prep-offline-v1"), k = await c.keys(); if (k.some(x => /app\\.js/.test(x.url)) && k.some(x => /forms\\.js/.test(x.url)) && navigator.serviceWorker.controller) return k.length; await new Promise(r => setTimeout(r, 100)); } return 0; })`); need(saved, "no offline copy");
    await srv.stop(); srv = null; await site.reload(); await sleep(300);
    const real = await ev("FORMS.length");
    if (real) { await go("#mock/half-1"); await click("#mkGo"); need(await ev(`document.querySelectorAll(".opt").length`) === 4, "no question offline"); log.push(`offline: ${saved} files saved in one visit; with the server stopped a real mock opens`); await site.close(); site = null;
      step = "every real item"; await open({ made: false, hash: "#mocks" });
      const m = await ev(`(async () => { const bad = []; let n = 0, tall = ["", 0]; for (const f of FORMS) { const ids = f.vs[f.v]; mockStart(f); for (let i = 0; i < ids.length; i++) { const m = B.m(); m.a = "0".repeat(i); m.pick = 0; m.at = Date.now(); localStorage.setItem("cissp.mock.v1", JSON.stringify(m)); drawMock(); n++; const x = B.faults(i % 25 === 0); if (innerWidth >= 1000) { const s = B.oneScreen(); if (s) x.push(s); } if (x.length) bad.push(ids[i] + " " + x.join(", ")); const h = document.querySelector(".run .card").offsetHeight; if (h > tall[1]) tall = [ids[i], h]; } localStorage.removeItem("cissp.mock.v1"); mockOn = false; } return { bad, n, tall }; })()`);
      need(m.n === 310, "measured " + m.n + " items, not 310"); need(!m.bad.length, m.bad.length + " of " + m.n + " items: " + m.bad.slice(0, 5).join(" | ")); log.push(`all ${m.n} real items fit ${width} x ${height}: no sideways scroll, controls at least 44 px${width >= 1000 ? ", stem, options, time and Next on one screen" : ""}; tallest ${m.tall.join(", ")} px`);
      // The same search for leaks, on the real pool, after a finished real mock with misses.
      step = "held out, real pool"; const lk = await ev(`(async () => { addEv("mockstart", "half-1", { id: "realstart001", v: 1 }); addEv("mock", "half-1", { id: "mkrealstart001", x: { a: "1".repeat(60), v: 1, s: "realstart001", b: Date.now(), m: 9, p: 0, out: 0 } }); let n = 0; const out = []; for (const h of ${JSON.stringify(routes)}) { location.hash = h; await new Promise(r => setTimeout(r, 15)); for (let k = 0; k < 11; k++) { n++; if (B.leak()) { out.push(h); break; } const b = document.querySelector("#next") || document.querySelector("#dk"); if (!b || !/five|miss|mixed|check|diag/.test(h)) break; b.click(); } } return { out, n }; })()`); await go("#mockres/mkrealstart001"); const seenThere = await ev("B.leak()"); need(seenThere === 60, "the search finds " + seenThere + " of the 60 items on their own result page"); need(!lk.out.length, "a mock item shows on " + lk.out.slice(0, 5)); log.push(`held out, real pool: ${lk.n} screens, none holds a mock stem or explanation`);
    } else need(false, "the site has no forms");
    await shut();
  } catch (e) { await shut().catch(() => {}); console.log(`== ${width} x ${height}, mocks, ${((Date.now() - t0) / 1000).toFixed(0)} s\nFAIL ${e.message}\n${log.join("\n")}\n`); return "FAIL"; }
  console.log(`== ${width} x ${height}, mocks, ${((Date.now() - t0) / 1000).toFixed(0)} s\nPASS all steps\n${log.join("\n")}\n`);
  return "PASS";
}
