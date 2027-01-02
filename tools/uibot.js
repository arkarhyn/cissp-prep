// Headless UI test: a student that works the site only through clicks, keys and links.
// Run it with: node tools/run-bot.mjs. It starts on a page opened with empty storage
// and writes PASS or FAIL over the page.
// After the first pass it checks the daily set by reloading the page for real, one stage at a time (STAGES).
(async function () {
  const log = [], wait = ms => new Promise(r => setTimeout(r, ms));
  let step = "start";
  const ok = (c, msg) => { if (!c) throw new Error(step + ": " + msg); };
  const el = s => { const e = $(s); ok(e, "no " + s); return e; };
  const click = async s => { el(s).click(); await wait(30); };
  const open = async h => { if (location.hash === h) route(); else location.hash = h; await wait(40); };
  const key = async k => { document.body.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); await wait(20); };
  const text = () => app.textContent;
  // Simulates a closed tab: what lived only in memory is gone.
  const reopen = async () => { RUN = null; LEARN = { id: "", tier: "", slide: 0 }; await open("#home"); };
  const reply = async (right, cf) => { await click(`.opt[data-ix="${right ? 0 : 1}"]`); await click(`[data-cf="${cf}"]`); };
  const report = (pass, msg) => {
    document.title = (pass ? "PASS " : "FAIL ") + msg;
    document.body.innerHTML = `<pre style="margin:0;padding:14px;white-space:pre-wrap;font:16px/1.5 monospace;color:#fff;background:${pass ? "#1a7f37" : "#b62324"}"></pre>`;
    document.body.firstChild.textContent = (pass ? "PASS " : "FAIL ") + msg + "\n" + log.join("\n");
  };
  await null; // let the rest of this file load first
  const stage = sessionStorage.getItem("bot.stage");
  if (stage !== null) { runStage(Number(stage), report); return; }
  if (window.BOT_PART === "stages") { nextStage(0); return; }
  try {
    step = "check";
    await open("#check/1.1");
    for (let i = 0; i < 5; i++) { await reply(true, 2); await click("#next"); }
    ok(/Check 1\.1: passed/.test(text()), "a perfect run did not pass");
    log.push("check passed with 5 of 5");

    step = "retake";
    const again = $$("a,button", app).find(b => /Retake the check/.test(b.textContent));
    again.click(); await wait(40);
    ok(/1 of 5/.test(text()) && $(".opt"), "Retake did nothing");
    log.push("retake starts again");

    step = "resume check";
    await reply(false, 2); await click("#next"); await reply(true, 0); await click("#next");
    await reopen();
    ok(/Question 3 of 5/.test(text()), "no resume card on Today");
    await click('.card.hl a[href="#check/1.1"]');
    ok(/3 of 5/.test(text()), "did not resume at question 3");
    for (let i = 0; i < 3; i++) { await reply(true, 2); await click("#next"); }
    ok(/Check 1\.1: passed/.test(text()) && S.att["1.1"].length === 2, "resumed attempt was not recorded");
    await reopen();
    ok(!/Pick up where/.test(text()), "resume card stayed after finishing");
    log.push("check resumes after a closed tab and still counts");

    step = "misses";
    ok(missList().length === 2, "expected 2 misses, got " + missList().length);
    await open("#drills"); await click('a[href="#misses"]');
    ok(/Topic shown after/.test(text()) && !/1\.1 /.test($(".card .dom").textContent), "topic not hidden");
    const before = JSON.stringify([S.att, S.ans, place("1.1")]);
    await key("1"); await key("s");
    ok($("#next"), "keys did not answer");
    ok(/1\.1/.test($(".card .dom").textContent), "topic not shown after answering");
    await key("Enter");
    ok(/2 of 2/.test(text()), "Enter did not go on");
    await key("d"); await key("Enter");
    ok(/My misses/.test(text()) && $("#again"), "no results page");
    ok(JSON.stringify([S.att, S.ans, place("1.1")]) === before, "a drill changed real progress");
    log.push("misses drill works by keyboard and leaves progress alone");

    step = "mixed";
    await open("#drills");
    ok(/Unlocks at two Studied/.test(text()), "should start locked");
    await open("#check/1.2");
    for (let i = 0; i < 5; i++) { await reply(true, 1); await click("#next"); }
    for (const id of ["1.1", "1.2"]) { await open("#obj/" + id); await click("#studied"); }
    await open("#home"); await click('a[href="#mixed"]');
    for (let i = 0; i < 10; i++) { ok(/Topic shown after/.test(text()), "topic not hidden"); await reply(true, 2); await click("#next"); }
    ok(/Mixed set: all right/.test(text()), "no results page");
    await click("#again"); ok(/1 of 10/.test(text()), "Another mixed set did nothing");
    log.push("mixed set unlocks at two studied and runs twice");

    step = "lesson place";
    await open("#obj/3.4");
    if ($("#learn [data-tier=deep]")) await click("#learn [data-tier=deep]");
    await click("#sNext"); await click("#sNext");
    await reopen();
    ok(/Lesson 3\.4/.test(text()) && /Slide 3 of/.test(text()), "no lesson on the resume card");
    await click('.card.hl a[href="#obj/3.4"]'); ok(/Slide 3 of/.test(text()), "lesson did not reopen at slide 3");
    log.push("lesson reopens at the same slide");

    step = "recall";
    await click("#learn [data-tier=refresher]"); await click("#recall");
    const n = REFRESH["3.4"].memo.length;
    ok($$(".cover").length === n, "lines not covered");
    await click(".cover"); ok($$(".cover").length === n - 1 && $("#learn").textContent.includes(REFRESH["3.4"].memo[0]), "tap did not reveal the line");
    await click("#coverAll"); ok($$(".cover").length === n, "Cover them again failed");
    await click("#recall"); ok(!$(".cover"), "Recall mode did not turn off");
    log.push("recall covers, reveals and turns off");

    step = "sequences";
    for (const q of SEQS) {
      await open("#drills"); await click(`a[href="#seq/${q.id}/learn"]`);
      const shown = e => e && getComputedStyle(e).visibility === "visible" && e.getClientRects().length > 0;
      for (let i = 0; i < q.steps.length; i++) {
        await wait(700);
        if (shown($("#sqCover"))) {
          ok(shown($(".slots li.cur .nm")) && !$$(".tile").some(shown), `${q.id} step ${i + 1}: names and tiles must not be on screen together`);
          ok($$(".slots li:not(.veil)").every(e => { const b = e.getBoundingClientRect(); return e.classList.contains("done") || (b.top >= el("#sqFb").getBoundingClientRect().bottom - 1 && b.bottom <= innerHeight); }), `${q.id} step ${i + 1}: part of the piece is hidden`);
          await click("#sqCover"); await wait(700);
        }
        ok(shown($(`.tile[data-ix="${i}"]`)) && !$$(".slots li:not(.done) .nm").some(shown) && !$$(".slots li:not(.done) .clue").some(shown), `${q.id} step ${i + 1}: the answer is on screen`);
        const r = el(".slots li.cur").getBoundingClientRect(), t = el(".tray").getBoundingClientRect(), side = t.left > r.left + 20;
        ok(r.top >= el("#sqFb").getBoundingClientRect().bottom - 1 && r.bottom <= (side ? innerHeight : t.top) + 1, `${q.id} step ${i + 1} is hidden`);
        await click(`.tile[data-ix="${i}"]`);
      }
      ok(/Clean run/.test(text()), q.id + " learn run not clean");
      await click("#sqAgain"); await click("#sqCover"); await click('.tile[data-ix="2"]');
      ok(shown($(".slots li.cur .clue")) && !shown($(".slots li.cur .nm")), q.id + ": a miss in Learn should show the clue, not the name");
      await open("#drills"); await click(`a.pri[href="#seq/${q.id}/guided"]`);
      ok(!$(".slots .nm").textContent && $(".clue"), "guided should show clues, not names");
      await click('.tile[data-ix="3"]');
      ok($('.tile[data-ix="3"]').classList.contains("bad") && $(".slots li.cur").classList.contains("bad"), "miss not shown where it was tapped");
      for (let i = 0; i < q.steps.length; i++) await click(`.tile[data-ix="${i}"]`);
      ok(/Work on/.test(text()) && !/Clean run/.test(text()), "a run with a miss must not be clean");
      await click("#sqAgain");
      for (let i = 0; i < q.steps.length; i++) await click(`.tile[data-ix="${i}"]`);
      await click(`a.pri[href="#seq/${q.id}/memory"]`);
      ok(!$(".clue"), "From memory must not show clues");
      for (let i = 0; i < q.steps.length; i++) await click(`.tile[data-ix="${i}"]`);
      ok(/Clean run/.test(text()), q.id + " memory run not clean");
    }
    log.push(SEQS.length + " sequences, current step always in view: learn, guided with a miss, again, from memory");

    step = "layout";
    const small = [];
    for (const h of ["#home", "#drills", "#baseline", "#rate/1", "#diag/4", "#results", "#map", "#obj/3.4", "#obj/1.1", "#session", "#listen", "#notes", "#settings", "#seq/incident/guided"]) {
      await open(h);
      ok(document.documentElement.scrollWidth <= innerWidth + 1, h + " scrolls sideways: " + $$("main *").filter(e => e.getBoundingClientRect().right > innerWidth).slice(0, 4).map(e => e.tagName + "." + e.className + " " + e.textContent.slice(0, 20)).join(" | "));
      if (window.TOUCH) for (const b of $$("button,.btn,.cell,nav a,.lnk")) { const r = b.getBoundingClientRect(); if (r.height && r.height < 43.5) small.push(`${h} ${b.textContent.trim().slice(0, 20)} ${r.height.toFixed(0)}px`); }
    }
    ok(!small.length, "under 44 px: " + [...new Set(small)].slice(0, 12).join("; "));
    log.push("14 pages fit " + innerWidth + " px wide" + (window.TOUCH ? ", every button at least 44 px" : ""));
    if (window.BOT_PART === "steps") { report(true, "all steps"); return; }
    sessionStorage.setItem("bot.log", JSON.stringify(log)); nextStage(0);
  } catch (e) { report(false, e.message); }
})();

/* ---------- Stages: each starts from a real page load ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
const need = (c, msg) => { if (!c) throw new Error(msg); };
const say = m => sessionStorage.setItem("bot.log", JSON.stringify(JSON.parse(sessionStorage.getItem("bot.log") || "[]").concat(m)));
const keep = v => sessionStorage.setItem("bot.keep", JSON.stringify(v)), kept = () => JSON.parse(sessionStorage.getItem("bot.keep"));
const tap = async s => { const e = typeof s === "string" ? $(s) : s; need(e, "nothing to tap: " + s); e.click(); await wait(30); };
const press = async k => { document.body.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); await wait(30); };
const goto = async h => { location.hash = h; await wait(40); };
const NOW = Date.now(), ago = d => NOW - d * DAY;
let evn = 0;
const E = (k, i, x) => Object.assign({ id: "botevent" + String(++evn).padStart(5, "0"), at: ago(30) + evn * 1000, k, i }, x);
const A = (i, ok, x) => E("ans", i, Object.assign({ ok, cf: 1, t: ok ? "0" : "1" }, x));
const right = () => DIAG.map(q => A(q.id, 1)); // the diagnostic finished, everything Strong
const CH = () => CARDS.find(c => c.c), OR = () => CARDS.find(c => c.ord);
const inSet = (...l) => ({ day: dayKey(), extra: false, i: 0, st: null, log: [], list: l.map(x => (x.q ? { t: "c", role: "card", id: x.id, was: 0 } : { t: "q", role: "diag", id: x, was: 0 })) });
const halfCheck = () => { const ids = checkFor("1.2").map(q => q.id); return { run: { dom: "k1.2", retake: true, fresh: "#check/1.2", i: 1, right: 1, blind: [], pick: null, order: null, phase: "pick", a: null, list: ids, log: [{ id: ids[0], ok: true, cf: 2 }], at: NOW }, ev: E("ans", ids[0], { ok: 1, cf: 2, t: "0", at: NOW - 60000 }) }; };
const evCount = () => JSON.parse(localStorage.getItem(EV_KEY)).length;
// Everything that makes up "the same state": the text, every button as it looks, and the set itself.
const shot = () => ({ look: JSON.stringify([app.textContent, $$("button", app).map(e => [[...e.classList].sort().join(" "), e.dataset, e.disabled, e.getAttribute("aria-pressed")]), FIVE && [FIVE.i, FIVE.st, FIVE.log]]), n: evCount() });
const same = what => { const k = kept(); need(shot().look === k.look, what + " did not come back the same"); need(evCount() === k.n, what + " wrote an event again"); };
const visible = e => { const r = e.getBoundingClientRect(), top = $("header").getBoundingClientRect().bottom; return r.height > 0 && r.top >= top && r.bottom <= innerHeight; };
// No sideways scroll, and every control of the new screens at least 44 px high.
const fits = where => {
  need(document.documentElement.scrollWidth <= innerWidth, where + " scrolls sideways");
  for (const b of $$(".five button,.five a,.tags button")) { const r = b.getBoundingClientRect(); need(!r.height || r.height >= 43.99, where + ": " + b.textContent.trim().slice(0, 24) + " is " + r.height.toFixed(1) + " px high"); }
};
const answerItem = async good => {
  if ($("[data-cf]")) { await tap(`.opt[data-ix="${good ? 0 : 1}"]`); await tap('[data-cf="1"]'); return; }
  if ($("#show")) await tap("#show");
  if ($(".opt")) { await tap(`.opt[data-ix="${good ? 0 : 1}"]`); return; }
  if (!good) await tap('.tile[data-ix="1"]');
  for (let i = 0; $(".tile"); i++) await tap(`.tile[data-ix="${i}"]`);
};
const noBacklog = where => {
  const box = app.cloneNode(true); $$(".stem,.opts,.fb,.tiles,.ordlist", box).forEach(e => e.remove()); // the study text itself may say "due care"
  const t = box.textContent.replace(/\s+/g, " "), m = /\b(2[5-9]|30|5[5-9]|60)\b(?! ?m\b)|streak|overdue|backlog|\bdue\b|\d+ (still|left|waiting|to go)\b|\d+ questions? you/i.exec(t);
  need(!m, where + " shows \"" + (m && t.slice(Math.max(0, m.index - 25), m.index + 30)) + "\"");
};
const STAGES = [
  { name: "launch, no address", seed: () => ({ ev: [A("diag-1.1-a", 1)] }), run: async () => { need(view === "five" && $$(".opt").length === 4 && $$(".opt").every(b => !b.disabled), "no answerable item"); fits("first screen"); } },
  { name: "launch at #home", hash: "#home", seed: () => ({ ev: [A("diag-1.1-a", 1)] }), run: async () => { need(view === "five" && $(".opt"), "no item"); await tap('nav a[data-nav="home"]'); need(view === "home" && $("h1").textContent === "Today" && $("#fiveGo.pri"), "Today did not open"); fits("Today"); await tap("#fiveGo"); need(view === "five", "Start did not open the set"); } },
  { name: "launch, today done", hash: "#home", seed: () => ({ ev: [A("diag-1.1-a", 1), E("day", dayKey(), { at: NOW })] }), run: async () => { need(view === "home" && app.children[1].id === "fiveBox" && /Done for today/.test(app.children[1].textContent) && !$(".pri", app), "Today done state is wrong"); fits("Today done"); } },
  { name: "launch, empty log", seed: () => ({ ev: [] }), run: async () => { need(view === "home" && /Start rating/.test(app.textContent) && !$("#fiveBox"), "no baseline start"); } },
  { name: "launch, first pull brings a log", seed: () => { const e = A("diag-1.1-a", 1); return { ev: [], [SYNC_KEY]: { url: "data:application/json," + encodeURIComponent(JSON.stringify({ ok: true, api: 2, rows: [[e.at, "ans", e.i, "", 1, 1, "0", e.id, ""]] })) + "#", key: "k" } }; }, run: async () => { await wait(300); need(view === "five" && $(".opt"), "the Five did not open after the pull"); say("launch: answerable item at once with no address and at #home, Today opens, done, empty log, first pull"); } },

  { name: "a whole set", seed: () => ({ ev: [A("diag-1.1-a", 1)] }), run: async () => {
    for (let i = 0; i < 5; i++) { need(new RegExp(i + 1 + " of 5").test(app.textContent), "position"); await answerItem(i !== 1); fits("item " + (i + 1)); need(!!$("[data-tag]") === (i === 1), "tags on item " + (i + 1)); await tap("#next"); }
    need(/Done for today/.test($("h1").textContent) && /4 \/ 5 right/.test(app.textContent), "end screen count"); need($$(".olist .pl-strong").length === 4 && $$(".olist .pl-weak").length === 1, "end screen list");
    need($("#fiveGo") && /Five more/.test($("#fiveGo").textContent) && !$("#fiveGo.pri"), "Five more"); fits("end screen");
    const l = EV.filter(e => e.at >= NOW - 60000 && (e.k === "ans" || e.k === "card")); need(l.length === 5 && l.every(e => Number.isInteger(e.x.ms) && e.x.ms > 0), "x.ms"); need(EV.filter(e => e.k === "day" && e.i === dayKey()).length === 1, "day event"); need(!/\bms\b/.test(app.textContent), "time shown"); } },
  { name: "relaunch after finishing", hash: "#home", run: async () => { need(view === "home" && /Done for today/.test($("#fiveBox").textContent) && !$(".pri", app), "not the done state"); await tap("#fiveGo"); need(view === "five" && /1 of/.test(app.textContent), "Five more did not start"); say("a set of five: counts, list, one day event, time saved and not shown, relaunch shows Today done, Five more runs"); } },

  { name: "question", seed: () => { const h = halfCheck(); return { ev: [A("diag-1.1-a", 1), h.ev], [RUN_KEY]: h.run, [FIVE_KEY]: inSet("diag-1.3-a", CH(), OR()) }; }, run: async () => { need($(".opt"), "no question"); await tap('.opt[data-ix="2"]'); keep(shot()); } },
  { name: "question came back", hash: "#home", run: async () => { same("the question"); need($(".opt.sel"), "pick lost"); await answerItem(false); await tap('[data-tag="2"]'); keep(shot()); } },
  { name: "answered item came back", hash: "#home", run: async () => { same("the answered item"); need($('[data-tag="2"].on[aria-pressed=true]'), "tag not selected"); await tap("#next"); need($("#show") && !$(".opt"), "no card"); await tap("#show"); keep(shot()); } },
  { name: "revealed card came back", hash: "#home", run: async () => { same("the revealed card"); need($$(".opt").length === 4, "options gone"); await answerItem(false); await tap('[data-tag="4"]'); keep(shot()); } },
  { name: "answered card came back", hash: "#home", run: async () => { same("the answered card"); need($('[data-tag="4"].on'), "tag not selected"); await tap("#next"); await tap('.tile[data-ix="0"]'); await tap('.tile[data-ix="2"]'); await tap('.tile[data-ix="1"]'); await wait(1000); need(FIVE.st.slips === 1 && FIVE.st.at === 2, "taps"); keep(Object.assign(shot(), { st: FIVE.st })); } },
  { name: "half-tapped card came back", hash: "#home", run: async () => {
    need(JSON.stringify(FIVE.st) === JSON.stringify(kept().st) && evCount() === kept().n, "half-tapped state lost"); need($$(".tile.placed").length === 2, "placed tiles");
    for (let i = 2; $(".tile"); i++) await tap(`.tile[data-ix="${i}"]`); need(/1 wrong tap/.test(app.textContent) && EV[EV.length - 1].ok === 0, "the wrong tap was forgotten"); await tap("#next");
    await goto("#home"); need($('.card.hl a[href="#check/1.2"]'), "the half-done check is gone"); await tap('a[href="#check/1.2"]'); need(/2 of 5/.test(app.textContent), "the check did not resume");
    say("closing and reopening keeps a question, a revealed card, a half-tapped card and answered items; the half-done check survives"); } },
  { name: "Clear this device", seed: () => ({ ev: [A("diag-1.1-a", 1)] }), run: async () => { need(localStorage.getItem(FIVE_KEY), "no saved set"); await goto("#settings"); await tap("#wipe"); await tap("#wipeSure"); need(EV.length, "a double tap cleared the device"); await wait(600); await tap("#wipeSure"); need(!localStorage.getItem(FIVE_KEY) && /Start rating/.test(app.textContent), "the set was not cleared"); say("Clear this device removes the set"); } },

  { name: "choice card", seed: () => ({ ev: right(), [FIVE_KEY]: inSet(CH(), CARDS.filter(c => c.c)[1], CARDS.filter(c => c.c)[2], CARDS.filter(c => c.c)[3]) }), run: async () => {
    const c = CH(), all = () => document.querySelector("main").innerHTML, has = () => c.c.some(x => all().includes(esc(x)));
    need(!has() && !$(".opt") && $("#dk"), "options in the page before the tap"); await tap("#show"); need(c.c.every(x => all().includes(esc(x))) && $("#dk"), "options missing after the tap");
    await tap('.opt[data-ix="1"]'); need($('.opt[data-ix="1"].hit.wrong') && getComputedStyle($(".opt.hit")).animationName === "hitbad" && $(".opt.right") && app.textContent.includes(c.why), "wrong pick feedback"); await tap("#next");
    await tap("#show"); await tap('.opt[data-ix="0"]'); need($(".opt.hit.right") && !$("[data-tag]"), "right pick feedback"); await tap("#next");
    await tap("#dk"); need(!$("[data-tag]") && EV[EV.length - 1].ok === 0, "don't know before the reveal"); document.activeElement.blur();
    await press("Enter"); need(FIVE.i === 3 && $("#show") && !$(".opt") && !FIVE.st.open, "one Enter went on and also showed the next card's options"); await press("Enter"); need($$(".opt").length === 4, "Enter did not reveal"); await press("3"); need($$(".opt")[2].classList.contains("hit"), "3 did not pick"); document.activeElement.blur(); await press("Enter"); need(/Done for today/.test(app.textContent), "Enter did not go on");
    say("choice card: options only after the tap, flash where tapped, don't know before and after, keys 1 to 4 and Enter"); } },
  { name: "ordered card", seed: () => ({ ev: right(), [FIVE_KEY]: inSet(OR(), CARDS.filter(c => c.ord)[1]) }), run: async () => {
    need($$(".tile").some((t, i) => Number(t.dataset.ix) !== i), "starts solved"); await answerItem(true); need(/Correct/.test(app.textContent) && EV[EV.length - 1].ok === 1 && !$("[data-tag]"), "clean run"); await tap("#next");
    await tap('.tile[data-ix="3"]'); need($('.tile[data-ix="3"].bad') && $$(".tile.bad").length === 1, "no flash on the tapped step"); fits("after a wrong tap"); for (let i = 0; $(".tile"); i++) await tap(`.tile[data-ix="${i}"]`);
    need(EV[EV.length - 1].ok === 0 && $$("[data-tag]").length === 4, "a wrong tap must make it a miss"); say("ordered card: one clean run, one with a wrong tap"); } },
  { name: "tags in a check", hash: "#check/1.1", seed: () => ({ ev: [] }), run: async () => {
    await answerItem(true); need(!$("[data-tag]"), "tags after a right answer"); await tap("#next"); await answerItem(false); need($$("[data-tag]").length === 4, "no tags"); await tap('[data-tag="1"]'); await tap('[data-tag="3"]'); need($$("[data-tag].on").length === 1, "two tags on"); fits("tags"); keep(shot()); } },
  { name: "tag kept in a check", hash: "#check/1.1", run: async () => {
    need($('[data-tag="3"].on') && evCount() === kept().n, "tag lost"); await tap("#next"); await tap("#dk"); need(!$("[data-tag]"), "tags after don't know"); await tap("#next");
    await answerItem(false); await tap("#next"); await answerItem(true); await tap("#next"); need(/Check 1\.1/.test($("h1").textContent) && $("details .fb.bad") && !$("[data-tag]"), "tags in the review list");
    say("tags: check, set and card; one tap replaces the last; kept after a reload; not after a right answer, don't know or in review"); } },

  { name: "tags in a domain's diagnostic", hash: "#diag/1", seed: () => ({ ev: [A("diag-2.1-a", 1)] }), run: async () => { await answerItem(false); await tap('[data-tag="2"]'); need(document.activeElement === $("#next"), "Enter would press the tag again"); fits("tags"); keep(shot()); } },
  { name: "tag kept in a domain's diagnostic", hash: "#diag/1", run: async () => { same("the diagnostic feedback"); need($('[data-tag="2"].on'), "tag lost"); await tap("#next"); need($("[data-cf]"), "did not go on"); say("a domain's diagnostic keeps its feedback screen and tag after a reload"); } },

  { name: "no backlog", seed: () => ({ ev: DIAG.map((q, i) => A(q.id, i % 4 === 1 && i < 120 ? 0 : 1)).concat(CARDS.slice(0, 30).map(c => E("card", c.id, { ok: 1, at: ago(37) })), E("cfg", "exam", { t: dayKey(NOW + 100 * DAY) })) }), run: async () => {
    need(missList().length === 30, "seed: " + missList().length + " misses"); const od = Object.values(S.card).filter(c => c.due <= dayKey(ago(30))).length; need(od === 30, "seed: " + od + " overdue cards");
    noBacklog("the Five"); await goto("#home"); noBacklog("Today"); need(/days to/.test(app.textContent) && /per week/.test(app.textContent) && /Objectives studied/.test(app.textContent), "countdown, pace or studied count gone"); fits("Today");
    await goto("#drills"); noBacklog("Drills"); need($('a[href="#misses"]'), "no misses drill"); await tap('a[href="#misses"]'); for (let i = 0; i < 10; i++) { await answerItem(i % 2); await tap("#next"); } need(/My misses/.test(app.textContent), "misses end"); noBacklog("the misses end screen");
    await goto("#home"); await tap("#fiveGo"); while (FIVE) { noBacklog("an item"); await answerItem(false); noBacklog("an answered item"); await tap("#next"); } noBacklog("the end screen"); await goto("#home"); noBacklog("Today, done");
    say("30 misses and 30 cards overdue by 30 days: no count on Today, the Five, Drills or the end screens; countdown, pace and studied count stay"); } },
  { name: "every card fits", seed: () => ({ ev: right(), [FIVE_KEY]: inSet(...CARDS) }), run: async () => {
    need(!matchMedia("(any-pointer:coarse)").matches, "this browser reports a touch pointer, so the 44 px check proves nothing");
    for (let i = 0; i < CARDS.length; i++) { window.scrollTo(0, 0); if ($("#show")) { need(visible($("#show")), CARDS[i].id + ": Show the options is not fully in view"); fits(CARDS[i].id); await tap("#show"); } fits(CARDS[i].id + " open"); await answerItem(i % 3); fits(CARDS[i].id + " answered"); await tap("#next"); }
    fits("end screen"); say(CARDS.length + " cards in " + innerWidth + " x " + innerHeight + ": no sideways scroll, Show the options in view, controls at least 44 px with no touch pointer"); } }
];
function nextStage(i) {
  if (i >= STAGES.length) { sessionStorage.setItem("bot.stage", String(i)); location.reload(); return; }
  const s = STAGES[i];
  if (s.seed) { const d = s.seed(); localStorage.clear(); for (const k in d) lsSet(k === "ev" ? EV_KEY : k, d[k]); }
  sessionStorage.setItem("bot.stage", String(i));
  history.replaceState(null, "", location.pathname + (s.hash || "")); location.reload();
}
window.addEventListener("unhandledrejection", e => { document.title = "FAIL"; document.body.innerText = "FAIL bot: " + (e.reason && e.reason.stack); });
async function runStage(i, report) {
  await wait(60);
  const s = STAGES[i]; let bad = "";
  if (s) { try { await s.run(); } catch (e) { bad = s.name + ": " + e.message; } }
  if (s && !bad) { nextStage(i + 1); return; }
  const log = JSON.parse(sessionStorage.getItem("bot.log") || "[]");
  report(!bad, (bad || "all steps") + "\n" + log.join("\n"));
}
