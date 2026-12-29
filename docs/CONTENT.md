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

## Refresher and Deep tier

`content/ref-*.js` fills `REFRESH`, `content/deep-*.js` fills `DEEP` (both declared in `data/sources.js`). Same originality, accuracy and style rules as questions. Stick to the 2024 outline's topics for the objective (`data/outline.js`) and to concepts ISC2 and NIST agree on. No invented figures, dates or section numbers; if unsure, leave it out.

```js
REFRESH["3.4"] = {
  key:   ["5 to 8 key points, each one to two sentences (max 45 words)"],
  lens:  "How ISC2 frames this objective: the manager's view, 1 to 2 sentences.",
  traps: ["2 to 3 wrong instincts a practitioner has here, each with why it loses"],
  memo:  ["3 to 6 must-memorise items: lists, orders, definitions, one line each"],
  src:   ["sp800-53"]            // 1 to 3 keys from SOURCES in data/sources.js, only if truly relevant
};
DEEP["3.4"] = [                  // the Deep tier: a slide deck of 6 to 9 slides
  { h: "Slide title", pts: ["3 to 5 points, each max 45 words"], ex: "optional: one worked example or analogy, max 70 words" }
];
```

Deep slides go further than the refresher: define each term, show how the pieces relate, give a worked example, then end with a slide of exam angles (what ISC2 asks, how the wrong answers tempt). Together the slides cover every topic of the objective.

### Check items (`questions/chk-*.js`)

Five per objective: `chk-<obj>-01` to `-05`, `set: "check"`. Two lv 1 and three lv 2 (scenario). Each tests a different topic of the objective. The same field rules and limits as diagnostics apply.

**Best of several** (`best: true`, all lv 2; 1.4, 1.12 and 5.6 so far): every option is a sound step or a true fact, and only priority, or a need stated in the stem, separates them. Best option first, closest rival second. Each `no` says what is good about the option, then what it misses (30 words). The app explains the closest rival even after a right answer. A blind reviewer picks from shuffled options, and any second answer that can be argued means a rewrite.

### Mock items (`questions/mock-d*.js`, forms in `data/forms.js`)

The held-out pool: 310 items in three fixed forms, shown only inside a mock and in the review of a finished one. Field rules as above, plus:

- `id: "mock-<obj>-NN"`, two digits. A deleted item's number is never used again.
- At exam difficulty. In each form at least 70% are `lv: 2` and at least 50% `best: true`. The right option is the longest in 15 to 35% and the shortest in at most 35%.
- **Best of several** follows the check item rules above: every option is a sound step or a true fact, the closest rival comes second, and each `no` (30 words) says what is good about the option, then what it misses. **The stem must hold the fact that decides it** (a deadline, a duty, who has authority, what has already been done), so that a careful reader can defend one answer and no other.
- An lv 1 item asks for a concept at the depth of telling two close concepts apart, never a bare definition.
- **Nothing repeats:** not the fact or the decision of another mock item, a diagnostic, a check item, a card, a scene spot or a Deep lesson's worked example.
- No give-away by wording: the right option is not the only one that echoes the stem, the only careful one, the only complete one or the only one of its grammar. "Always", "only" and "never" are not reserved for wrong options.
- Options 22 words at most, so an item fits one laptop screen.
- **Review:** `tools/mock-review.mjs` makes the sheets and keeps the verdicts (`docs/reviews/`: ids, verdicts and hashes only). Three separate reviewers: facts, blind (stems and shuffled options, no key) and repeats. A changed item goes through all three again, with reviewers who have not seen it.
- **Once live, an item's meaning, and the order of its options, never change.** Give the new wording a new id and the form a new version in `data/forms.js`; a test pins both. Old results keep drawing from the old version.

## Cards (`content/cards.js`)

Recall cards for the daily set. Exactly 40, at least 3 per domain, at most 2 per objective, at least 5 ordered, none on an objective with a Deep lesson.

```js
{ id: "card-1.6-01", obj: "1.6", q: "Which governance document can staff choose not to follow?",
  c: ["Guideline", "Standard", "Baseline", "Procedure"],   // right one first; the app shuffles
  why: "Guidelines are recommended. Policies, standards, baselines and procedures are mandatory." }
{ id: "card-6.5-01", obj: "6.5", q: "Tap the stages of the security audit cycle in order, first to last.",
  ord: ["Plan and scope", "Gather evidence", "Report", "Follow up"], why: "..." }   // 4 to 7 steps, in order
```

- The question stands alone first, so it must be answerable with no options in sight. Never "Which of these".
- The answer is taught in the objective's refresher.
- It cannot be passed by matching words: no word or synonym that points at one option only, and all options of the same kind.
- One defensible answer, or one undisputed order.
- Limits: question and `why` 40 words, option 10, step 4. The right option is the longest in at most 40% of cards.
- `tools/card-rules.mjs` checks what a script can. Two separate reviewers do the rest: one checks facts and the refresher line, one sees only the question and shuffled options.

## Scenes (`content/scenes.js`)

- A spot is a "best of several" question at exam difficulty. Every option is a sound step, a true fact or a fair claim, and only priority separates them (BEST, FIRST, MOST, or who decides). An option that is plainly wrong gets rewritten.
- The best option comes first in `c`, its closest rival second. `no` gives three reasons, in order, why each other option ranks lower. Say what is good about it, then what it misses.
- One defensible best answer still holds: a blind reviewer picks from shuffled options, and any second answer that can be argued means a rewrite.
- The question stands alone first. The principle behind the answer is taught in the objective's refresher.
- Limits: question 45 words, option 12, `why` 40, each `no` 30.
- Its name is a thing in the story, never the term asked for.
- `at` is its place on the wide board (4 by 3), `ph` on a phone (3 by 4). Once published, places do not change.
- Links join two spots that are not obviously one topic. The hint never names either answer.

## Sequences (`data/sequences.js`)

Only processes with one order that ISC2, NIST or an RFC publishes; name it in `src` and `note`. Four to ten steps, in the right order. `s` is the step's name (6 words max); `d` is the clue shown in Guided, and in Learn before the steps are covered and after a miss (18 words max). A clue must fit its own step and no other, and must not contain the step's name. A separate reviewer checks order and clues against the source.
