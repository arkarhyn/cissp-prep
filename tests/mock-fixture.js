// Made-up mock forms for tests and screenshots, loaded just before app.js. They take the place of the real
// forms, which must never show up in a test's output or a picture. Same sizes and domain counts.
// Objectives take turns inside a domain, and domains come in order, so scores can be worked out by hand.
(() => {
  for (let i = QUESTIONS.length - 1; i >= 0; i--) if (QUESTIONS[i].set === "mock") QUESTIONS.splice(i, 1);
  FORMS.length = 0;
  const made = {}, doms = [20, 13, 16, 16, 16, 15, 16, 13], half = [9, 6, 8, 8, 8, 7, 8, 6];
  const word = ["harbour", "orchard", "lantern", "compass", "meadow", "anchor", "copper", "willow"];
  const build = (counts, tag) => counts.flatMap((n, d) => Array.from({ length: n }, (_, j) => {
    const list = OUTLINE.domains[d].objectives, obj = list[j % list.length].id, k = made[obj] = (made[obj] || 0) + 1;
    const id = `mock-${obj}-${String(k).padStart(2, "0")}`, w = word[(d + j) % 8];
    QUESTIONS.push({ id, obj, set: "mock", lv: 2, trap: false, best: j % 2 === 0,
      q: `Made-up question ${tag}${d + 1}.${j + 1}. A test team keeps its ${w} records in four places and has time to move only one of them today. Which place should the team pick FIRST?`,
      c: [`The ${w} shelf by the north door, step ${tag}${j}`, `The ${w} shelf by the south door, step ${tag}${j}`, `The ${w} drawer under the stairs, step ${tag}${j}`, `The ${w} box beside the window, step ${tag}${j}`],
      why: `Made-up reason ${tag}${d + 1}.${j + 1}: the north door opens first in this story.`,
      no: [1, 2, 3].map(x => `Made-up rival note ${x} for ${tag}${d + 1}.${j + 1}: a fair idea that comes later in this story.`) });
    return id;
  }));
  FORMS.push({ id: "full-1", title: "Full mock 1", min: 180, need: 56, v: 1, vs: { 1: build(doms, "a") } },
    { id: "full-2", title: "Full mock 2", min: 180, need: 56, v: 1, vs: { 1: build(doms, "b") } },
    { id: "half-1", title: "Half mock", min: 90, need: 31, v: 1, vs: { 1: build(half, "c") } });
})();
