// Headless UI test: a student that works the site only through clicks, keys and links.
// Inject it after app.js (ship-branch shot.ps1 -Inject) on a page opened with empty storage.
// Writes PASS or FAIL over the page; a screenshot is how to read it.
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
    report(true, "all steps");
  } catch (e) { report(false, e.message); }
})();
