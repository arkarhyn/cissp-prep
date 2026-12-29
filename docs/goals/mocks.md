# Goal: the learner can sit three realistic mock exams on questions never shown before, and one page says plainly how far from exam-ready they are

## Why / who uses it
One learner, on a laptop first and a phone second. There is no exam date yet, partly because nothing says "ready" or "not yet".
This is P4 in `docs/SPEC.md`: a held-out question pool, a mock exam, and a readiness rule that turns a feeling into numbers.
The learner asked for questions where several options are right and the best one wins, with feedback on why the closest rival ranks lower.

## Terms
- **Form:** a fixed list of mock items. `full-1` and `full-2`: 125 items, 180 minutes each. `half-1`: 60 items, 90 minutes. No item is in two forms. 310 items in all.
- **Items per domain (1 to 8):** full: 20, 13, 16, 16, 16, 15, 16, 13. Half: 9, 6, 8, 8, 8, 7, 8, 6.
- **Mock item:** a question as in `docs/CONTENT.md`, `set: "mock"`, `id: "mock-<obj>-NN"`, in `questions/mock-d*.js`. Which form it is in lives in `data/forms.js`, so item text is never copied.
- **Best of several:** `best: true`, rules in `docs/CONTENT.md`.
- **Attempt:** one sitting of a form. Starting one writes a `mockstart` event at once (item = form id). An attempt is **unseen** only if it is the earliest start of that form on any device. Any other is a **repeat**.
- **Result event:** kind `mock`, item = form id, written once when an attempt is finished. Its `x` holds the picked option of every item in form order (one character each, `-` for unanswered), the form version, the id of its `mockstart`, minutes used, times paused, and whether time ran out. Its event id is derived from the attempt, so finishing twice gives one event. A mock writes no `ans` events. `x` stays under 1,000 characters, the sync script's limit.
- **Pause:** the page was closed, or the device slept (a gap of over 60 seconds between clock ticks). The clock stops only then. It keeps running in a hidden tab or on another page of the app.
- **Bot** is `tools/run-bot.mjs` with `tools/uibot.js`, extended. **Unit** is `node --test tests/`.

## Done when

| # | Criterion | Check that can fail | Evidence to show |
|---|---|---|---|
| 1 | The pool is exactly 310 items in three forms with the domain counts above, no item in two forms. Each objective has at least 1 item in each full form and at least 2 in the pool, and within a domain the objectives' pool counts differ by at most 3. | `node tools/check.mjs --full`, extended; it also requires `data/forms.js` and every mock file to be loaded by `index.html` | Checker output, and each new rule failing on its own broken example |
| 2 | Difficulty and shape: in every form at least 70% of items are `lv: 2` and at least 50% are `best: true`; the right option is the longest in 15 to 35% and the shortest in at most 35%; all existing question rules pass. | Same checker | Counts per form |
| 3 | Every item is accurate. A fresh facts reviewer, who did not write the item, checks key, `why` and each `no` against the 2024 outline and ISC2 or NIST concepts. | Verdicts are saved as files, and a script checks that all 310 ids have a pass that matches a hash of the final item text. Any change to an item reruns criteria 3, 4 and 5 for it, with a reviewer who has not seen it | Script output: totals per domain, ids that failed first time |
| 4 | Every item has one best answer and is hard for the right reason. A fresh blind reviewer gets only a sheet of stems and shuffled options (up to 40 items, no key, told not to open the repo) and picks one. An item fails if the pick differs from the key, if another option is as good or better under the need stated in the stem, or if wording alone gives it away. For `best: true` items the reviewer also names the closest rival and what it gets right; if no rival is tempting, the item fails. | A script makes the sheets and compares picks with keys; verdict files with hashes as in 3. After 3 failed rounds an item is deleted and a different one written | Script output: first-round and final pass counts per domain, ids replaced |
| 5 | No item repeats another: no mock item asks for the same fact or the same decision as another mock item, a diagnostic, a check item, a card, a scene spot or a Deep lesson's worked example. | For each objective a reviewer reads its mock items beside all of those and gives a verdict per item, saved with hashes as in 3 | Script output, ids replaced |
| 6 | Held out: no mock item is rendered anywhere except inside a running mock and the review of a finished one. This covers the Five, checks, drills, misses, mixed set, objective pages, chapter quizzes and the notebook, also after a finished mock with wrong answers. | Unit over every item maker, by id, with a finished mock in the log. Bot: finish a mock with misses, visit every other route, search the page for full stems and `why` texts | Test names, bot output |
| 7 | Exam conditions: one question at a time, `n of 125` and time left visible, options shuffled, no going back (browser Back included), no right or wrong shown until the end, and no attribute, class or order in the page that identifies the right option. Nothing is picked for the learner; "Next" works only after a pick. Before starting, one screen states these rules, the length, that starting uses up the unseen attempt, and "fixed-length simulation, not the real adaptive exam". | Bot: a full 125 item sitting, Back pressed midway, the page inspected at every item | Bot output, screenshots of the start and exam screens on the test form |
| 8 | Nothing is lost: closing or reloading midway brings back the same item, order, option order and time left, from Today and from Mocks. A paused mock has its own storage key, never expires, and goes only with "Clear this device" or by ending it. The clock follows the Pause rule above and the result says how many times it was paused. An answered item cannot be changed after a reload. The Five or another quiz done in between does not disturb it. A second open tab that writes later does not erase a finished result. | Bot: reload at items 1, 60 and 125, with the Five done midway; two tabs. Unit with a changed clock: hidden tab, sleep, resume after 30 days | Output |
| 9 | Time running out ends the mock at once: unanswered items count as wrong and the result says so. "End now" needs two deliberate taps. A mock ended with fewer than 90% answered is saved but does not count toward readiness, and its form is used up like any other. | Unit and bot with a fake clock | Output |
| 10 | The result page shows: overall percent, each domain's percent and count, the three weakest objectives with counts and lesson links (lowest percent, then most misses, then outline order), time used, times paused, unseen or repeat. Below it, a review of each item: the pick, the right option, `why`, and for a wrong pick why that pick ranks lower. Filters: missed, all, by domain. It opens again later from Mocks and on another device after sync. | Bot on a seeded attempt with a hand-worked score; unit compares every number with hand-worked values | Output, screenshots at both sizes on the test form |
| 11 | Readiness, on the Mocks page: three rules, each with met or not met and its number. (a) The latest countable attempt at `full-1` and at `full-2` are both 75% or more. Countable: unseen, or a repeat started 60 or more days after that form was last sat, which is labelled "repeat, may flatter you". If a form cannot count yet, the page gives the date it can. (b) Every domain at 70% or more, using only the first answer ever given to each check item and the items of unseen mocks (unanswered counts as wrong), answered in the last 30 days, with at least 10 in the domain, else "not enough answers yet". (c) 56 of 62 objectives Retained. "Ready to book" shows only when all three are met. It never claims to predict a pass. | Unit: nothing done, each rule just under and exactly at its limit, a repeat at 59 and 60 days, a check answered twice, a 31 day old answer, 9 answers, under 90% answered, all met | Test names and results |
| 12 | Findable without choosing: Today has one quiet line to Mocks with readiness in at most 12 words. A paused mock shows on Today as the resume card. Mocks suggests what to sit next: the half once 31 objectives are Studied, the fulls once 56 are; before that it says so and still allows "Start anyway", warning that a full can only be unseen once. No streak, backlog or overdue count anywhere. Opening the site still goes to the Five. | Bot in each state | Output, screenshot of Today |
| 13 | Sync: `mock` and `mockstart` events wait for `api` 2 like the other newer kinds, then reach a second empty device through the real `apps-script/Code.gs` (run in a vm with a stubbed Sheet) and give the same result page and readiness. The same form started on two devices keeps both, and only the earlier start is unseen. Backup export and import keep them. The app as of commit 0e0134f ignores both kinds without an error. | Unit, loading that commit's files with `git show` for the last part | Test results |
| 14 | Existing behaviour is untouched: placement, Studied, Checked, Retained, miss list, cards and scenes are the same before and after a finished mock. All 95 existing tests and all bot steps pass unedited. A mock opens offline after one online visit. `?v=` numbers are bumped; SPEC, CONTENT and README describe what was built. | Unit before and after; `git diff 0e0134f -- tests` shows additions only; bot against a local server that is then stopped | Output, diff summary |
| 15 | Usable: at 390 x 660 and 1280 x 760 nothing scrolls sideways; controls are at least 44 px high; on the laptop size stem, options, time and Next fit one screen for the longest item. Keys 1 to 4 pick, Enter goes on, and holding Enter never skips an item. Text contrast at least 4.5:1 in dark and light. | Bot measures all 310 items at both sizes | Output; screenshots of the test form only |
| 16 | Results stay readable: each shipped form has a version, and its id list and every item's option order are pinned by a hash in a test. A change needs a new form version, and old results still draw from the old one. | Unit: the hash test fails on a reordered form and on reordered options; a version 1 result still draws after a made-up version 2 | Test results |

## No spoilers
The learner will sit these forms unseen, so mock stems, options and explanations never appear in the conversation, screenshots, commit messages, this file or the final report. Use ids and counts. Verdict files hold ids, verdicts and hashes only.
For judging difficulty, write 6 extra sample questions of the same kind outside the pool, put them through criteria 3 and 4, and show them in full in the final report.

## Must not change
- The 434 existing questions, cards, scenes and lessons; the `cissp.ev.v1` format; the meaning of existing events.
- Placement, Studied, Checked and Retained rules, and the Five's mix.
- `apps-script/Code.gs`: a change there needs a deployment only the learner can make.
- `docs/CONTENT.md` rules for existing content. Mock rules are added, not swapped in.

## Out of scope
Adaptive testing, domain sprints, ordering and matching items, more forms, new lessons, converting check items to best of several, the mistake log page, more scenes, reminders, a pass prediction, booking anything.

## Decisions already made
- Three fixed forms, not random sampling, so "unseen" can be proven.
- No going back, no feedback until the end.
- Wrong mock answers do not join the Five or the miss list. The result page links to the lessons instead.
- Best of several is the main style. Original content only: nothing copied or closely paraphrased from any book or bank.
- Same plain look as the rest of the app, using its existing styles. No streaks.
- A finished run ships to the live site.

## Assumptions
- 310 items is enough for now. A fourth form can come later.
- The clock stops while closed because life interrupts; the paused count keeps the result honest and does not disqualify it.
- The 60 day repeat rule exists because there are only two full forms, so one early bad sitting must not block "Ready to book" for good.
- `x` option characters are positions in the stored order, right option first, so a result can be redrawn without storing the shuffle.
- Item text is never edited once live if that would change its meaning; it gets a new id instead.

## How to work
- Engine first, on a tiny made-up form used only in tests, then content one domain at a time. Commit after each domain.
- Writers get `docs/CONTENT.md`, the domain's outline, its refreshers, and its existing questions to avoid repeats. At most 3 agents at once.
- One headless browser at a time, closed after each run: other programs share this PC. Never touch the learner's own Chrome, virtual machines or other repos.
- Never test against the live Sheet, and never open the sync link.

## Stop and ask only if
- Two criteria contradict each other or the repo.
- 40 items have been deleted under criterion 4: the writing brief is wrong, so ship nothing and report.
- Passing would need an edit to `Code.gs`, money, a sign-in or credentials.

## For the learner's review, live (not pass or fail)
- From the 6 samples: are the questions as hard as the laptop scene, or harder?
- Is stopping the clock right, or should it run on like the real exam?
- Does the readiness page help, or press?

## Decision log (filled in during the run)
- An answer counts once Next is pressed. A pick still unconfirmed when time runs out or the mock is ended is unanswered. The start screen says so.
- One sitting at a time. While one is open, no other form can be started.
- A paused mock stays paused until it is resumed: opening the site alone does not start its clock. The pause is counted on resuming.
- Quick reload counts as a pause, since the page was closed. Two tabs share one clock, and opening the second is not a pause.
- 60 and 30 day limits: the 60 uses local dates, as cards do, counted from the last time the form was sat. The 30 is exact to the moment, day 30 included.
- "The first answer ever given to a check item" is the first `ans` event of any kind.
- A mock ended under 90% answered also stays out of rule (b), since it "does not count toward readiness".
- Percentages are rounded down, so 74.9% never shows as 75%.
- While a form is being sat again, the review of its earlier sitting is covered.
- No new item in the top bar: the line on Today and the resume card lead to Mocks.
- Forms show items in their fixed order, domains mixed. Only the options are shuffled per sitting.
- The bot runner now opens its browsers one after another instead of four at once. Its steps are unedited.
- Verdicts are tied to the hash of the text on the reviewer's sheet, not to the item at the time of recording. All earlier verdicts were checked against their sheets: none was off.
- After the review per objective, one reviewer read all 310 items together for repeats across objectives. It found 16. All were rewritten and reviewed again.
- Any wording that made the answer easy to spot counts as a failed blind verdict, also when the pick was right.
- Two items failed three blind rounds and were deleted and replaced under new ids: mock-2.5-04 by mock-2.5-07, mock-3.10-01 by mock-3.10-05.
- mock-8.5-06 had passed everything, but part of its stem was printed in the run's own output, so it is replaced by mock-8.5-08.
- One slot in domain 6 moved from longest to middle right option, since the slot plan went over the 40% rule per file. Each form stays near 26%.
- The paused sitting is removed only once its result is stored. In a full browser it stays and can be ended again.
- The Baseline card and other older buttons on Today keep their 42 px height and light accent: not part of this change. The mock parts of Today meet criterion 15.
- For the 30 day window, every answer in a mock is dated by the end of that mock, since the saved result has no time per item. A mock left paused for weeks therefore counts as answered on the day it ended.

## Status (filled in during the run)
- 2026-12-28: not started. Baseline on `main` 0e0134f: 95 of 95 tests pass, checker 0 errors, 434 questions.
- 2026-12-28: engine, readiness, checker rules, unit tests and mock bot built and passing on the made-up form (126 of 126 unit tests). Content next.
- 2026-12-28: all 310 items and the 6 samples written and passed; three forms filled and pinned. 127 of 127 unit tests, checker 0 errors, 0 verdicts missing, bot passes at both sizes. Final review next.
- 2026-12-28: first final review: PASS with five findings, all fixed (contrast and height of Resume on Today, a full browser at the end, a stale second tab, two soft spots in the bot). 130 of 130 unit tests. Second final review on the fixed code next.
- 2026-12-28: second final review on the fixed code: PASS. All 16 criteria met. Shipped to main.
