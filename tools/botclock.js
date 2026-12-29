// Test only (tools/mockbot.mjs): a clock that can be moved forward. Never loaded by index.html.
(() => {
  const real = Date.now; let skew = Number(sessionStorage.getItem("bot.skew")) || 0;
  Date.now = () => real() + skew;
  window.botSkip = ms => { skew += ms; sessionStorage.setItem("bot.skew", String(skew)); };
})();
