# Writing content

Everything in this repo is original study material mapped to the ISC2 CISSP outline (2024, `data/outline.js`). Never copy or closely paraphrase questions or text from Sybex, LearnZapp, Boson, ISC2 official practice tests, Destination Certification, Mike Chapple, Thor, or any other question bank or book. Write from the concepts.

Run `node tools/check.mjs` (or `--domain N`) after every edit. It must report 0 errors.

## Questions

One file per domain and set: `questions/diag-d1.js`, `questions/chk-d1.js`, `questions/mock-d1.js`. Each file is plain JavaScript that pushes onto `QUESTIONS`:

```js
// Domain 1 diagnostic items. Original; see docs/CONTENT.md.
QUESTIONS.push(
{ id: "diag-1.9-a", obj: "1.9", set: "diag", lv: 1, trap: false,
  q: "An asset is worth $200,000 and a flood would destroy 25% of it. Floods are expected once every 10 years. What is the annualized loss expectancy?",
  c: ["$5,000", "$50,000", "$20,000", "$2,500"],
  why: "SLE = asset value x exposure factor = $50,000. ALE = SLE x ARO = $50,000 x 0.1 = $5,000.",
  no: ["$50,000 is the single loss expectancy, not the annual figure.",
       "$20,000 multiplies the asset value by the ARO and skips the exposure factor.",
       "$2,500 halves the correct figure; there is no step that divides by two."] },
{ id: "diag-1.9-b", ... }
);
```

| Field | Rule |
|---|---|
| `id` | `diag-<obj>-a` / `diag-<obj>-b` for diagnostics; `chk-<obj>-01`... for checks; `mock-<obj>-01`... for the held-out mock pool |
| `obj` | Objective id from `data/outline.js`, e.g. `"7.12"` |
| `set` | `diag`, `check` or `mock`. Mock items are never shown outside mock exams |
| `lv` | `1` = concept: knows ISC2's terms and definitions. `2` = scenario: a decision in a situation |
| `trap` | `true` when the most tempting wrong answer is the hands-on technical fix and the right answer is the governance, process or people answer |
| `q` | The stem. 70 words max. Use capitals for BEST, FIRST, MOST, PRIMARY, LEAST, NOT when the question hinges on them |
| `c` | Exactly 4 options, **correct answer first** (the app shuffles). 28 words max each |
| `why` | Why the correct answer is best, 1 to 3 sentences, teaching the concept |
| `no` | Three strings, one per wrong option in the same order: why it is not the best answer |

### What makes a good item

- **One defensible best answer under ISC2's view.** A careful reviewer must not be able to argue for a second option. If you need to argue, rewrite.
- **Think like a manager.** ISC2 rewards: human safety first; senior management owns risk; policy and process before technology; understand the business and the risk before acting; follow the plan and the law; least privilege, defense in depth, due care. Scenario items should test this.
- **Plausible distractors.** Each wrong option should be something a technician, a careless reader or someone with a half-remembered definition would pick. No joke options.
- **Similar option lengths.** The correct answer must not be the longest option more than 40% of the time in a file (the checker enforces this). Make distractors as specific as the answer.
- **No give-aways:** no "all/none of the above", no "both", no option letters in explanations (options are shuffled), no grammar cues between stem and answer.
- **Stable facts only.** Test concepts ISC2 and NIST agree on. Avoid port numbers, years, version trivia, and anything sources disagree on.
- **The two diagnostic items for an objective** test different topics in it: `a` (lv 1) a core concept, `b` (lv 2) a scenario. Pick the most exam-relevant topics.

### Style

Plain US English. No em or en dashes, and no hyphen between spaces as a clause separator: use commas, colons, full stops or parentheses. Keep it neutral and generic: no real company names, no military or operational detail.
