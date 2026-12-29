# CISSP Prep: spec

A personal CISSP study site for one learner who already works in cyber security: strong in some domains, new to others. Open it on a phone or a computer and study. The app baselines first, then spends time where the learner is weakest.

## Design principles

1. **Study the outline in force on exam day.** Built on the 2024 outline (effective 2024-04-15). ISC2 replaces it on 2027-04-15; every objective carries an outline version so content can be remapped.
2. **Think like a manager.** The exam rewards the risk and governance answer, not the hands-on fix. The "ISC2 lens" card, and a `trap` flag on questions whose tempting answer is the technical one.
3. **Self-rating is not a baseline.** Ratings are checked by questions answered with a confidence level. Sure and wrong = blind spot, the most valuable finding.
4. **Mocks measure readiness, not memory.** A held-out mock pool is never shown in practice.
5. **Real exam mechanics in mocks.** No going back, a timer, no feedback until the end. Labelled honestly as a fixed-length simulation, not true CAT.
6. **Question accuracy.** Writer, checker, two separate reviewers (facts; ambiguity and give-aways), one fixer. A "Flag this question" button feeds the next fix pass.
7. **Notes stay private.** Study content is public; notes and progress sync only to the learner's own Google Sheet, behind a secret key.
8. **Original content.** Mapped to the public ISC2 outline, linking free primary sources (ISC2, NIST, OWASP). Nothing copied from books or question banks.
9. **A readiness rule**, so "feel prepared" becomes a number.

## Features

### 1. Baseline (built)
1. Self-rate each of the 62 objectives: Know it cold / Rusty / Shaky / New to me.
2. Diagnostic: 2 questions per objective (one concept, one scenario), in 8 domain chunks, each answered with Sure / Think so / Guess, or "I don't know". Feedback after each item.
3. Placement per objective: **Blind spot** (any sure-but-wrong) > **Weak** > **Rusty** > **Strong**; rating-only placements are marked tentative.
4. Results: exam-weighted split, heat map, blind-spot list, study order (exam weight x weakness).

### 2. Study an objective
- Built: topics checklist, "In my words" notes with prompts, Studied toggle, diagnostic review.
- Built (P2): Refresher tier (one screen: key points, ISC2 lens, traps, must-memorise) for all 62 objectives; Deep tier (slides) for the weakest objectives first; a 5-item check per objective (pass at 4 of 5); test-out for objectives placed Strong (a pass counts as Studied and Checked); free source links.

### 3. Progress tracker (built, partly)
States: Studied, Explained (note of 40+ characters), Checked (80%+ on the check), Retained (passed a recheck 7+ days after the first pass). Domain bars, exam countdown and weekly pace.

### 4. Today
**The Five (built).** Opening the site, with no address or at `#home`, goes straight to a question: a set of five items at `#five`. After it the day is done.
- Mix: while the diagnostic is unfinished, 3 of its questions, 1 miss and 1 card. After that, 3 cards and 2 misses. Short pools are filled from the others, then from questions already met in Studied objectives. Never a mock item, never the same item twice.
- Only a diagnostic question with no answer yet counts toward placement. Misses and fillers are `ans` events with `v: 1`; cards are `card` events. Neither touches placement, Checked or Retained.
- The end screen says "Done for today" and writes one `day` event. Opening the site again that day shows Today, with "Five more" as an extra. No streaks, due counts or backlog totals anywhere.
- The set is kept on the device (`cissp.five.v1`) and reopens in the same state. One from an earlier date is dropped at the next launch; its answers still count.
- Items another device answered since the set was made are passed over. A pull never redraws the item on screen.

Also built: resume card, quick drills, study-next queue and a one-tap 15 to 20 minute session (a due recheck, the next objective by weakness and exam weight, then its check). The plan is kept for the day on the device.

### 5. Drills (built)
Ideas carried over from a checklist trainer: feedback where you tapped, a guided and a from-memory mode, and replaying what you miss.
- **Drill my misses:** up to ten questions answered wrong or guessed, oldest first. A right, unguessed answer on a later day clears an item.
- **Mixed set:** up to ten already-met questions across objectives marked Studied, topic hidden until answered. Unlocks at two.
- Answers in both are `ans` events with `v: 1`: they feed the miss list only, never placement or checks.
- **Sequence drills** (`data/sequences.js`): tap a process's steps in order. Learn shows three or four steps, covers them and asks for them back, piece by piece (never a name on screen that matches a tile to tap), Guided gives clues, From memory gives nothing. Misses, hints, time, best clean run. Kept on the device.
- **Recall mode:** covers a refresher's "Must memorise" lines until tapped.
- **Resume:** a half-done check, drill or chapter quiz (one day) and a Deep lesson's slide (14 days) come back from Today. Kept on the device.
- **Reach:** Next stays pinned, keys on a laptop, 44 px targets on any touch screen.

### 5b. Cards and mistake tags (built, first half)
- **Cards** (`content/cards.js`, 40): the question alone, then four options on request, or steps to tap in order. Scored by the app. They live only inside the Five.
- **Schedule:** right brings a card back after 3 days, then 7, 16, 35 and every 35. A miss brings it back the next day and starts over at 3. Never shown before its date. A card opens once its objective is Studied, or placed Strong or Rusty.
- **Mistake tags:** after a wrong pick, four optional buttons (Didn't know, Misread, Overthought, Picked the technical fix), saved as a `why` event that points at the answer. The last tap wins.
- **Time per answer** is saved quietly as `x.ms` on `ans` and `card` events and shown nowhere.
- Planned: a mistake log page, once there are tags to read.

### 5c. Scenes (first one built as a sample)
A story to click through in any order, beside the study material and never instead of it. `content/scenes.js`, page `#scene/<id>`.
- Twelve spots with fixed places, four open at the start. Each asks one recall question; answering brings up the spots it leads to. Unopened spots are not shown or counted.
- The questions are "best of several": all four options make sense, and the feedback says why the pick, or the closest rival, ranks lower. The learner asked for this after the first version (2026-12-28): the story worked, the questions were too easy.
- Two answered spots can be linked. A right pair draws a line and explains itself; a wrong pair gets one neutral line. Once two answers connect, a bar above the board says so, gives a clue and starts the linking (added 2026-12-28: the learner had not known links existed).
- Offered on Today, on the Five's end screen and on the objectives it touches. The launch still goes to the Five.
- Answers and links are `scn` events, an extra kind the deployed sync script already takes. They never touch placement, Studied, Checked, Retained or the miss list. A missed spot joins the Five on the card schedule; a spot answered right does not.
- **Before building more:** a week after first use, 6 questions on the scene and 6 on a similar topic studied the usual way. More scenes only if the scene scores better and the learner felt like opening it.

### 6. Mock exams and readiness (built)
Pages `#mocks`, `#mock/<form>` (start screen), `#mock/run` (the sitting) and `#mockres/<id>` (a result). Data: `data/forms.js` and `questions/mock-d*.js`.
- **Forms:** `full-1` and `full-2` (125 items, 180 minutes) and `half-1` (60 items, 90 minutes), 310 items, none in two forms. Fixed lists, so "unseen" can be proven. A form has versions; an old result is drawn from the version it was sat with.
- **Held out:** mock items live in their own lookup (`MOCKQ`). `QUESTION`, which every quiz, drill, card list and the Five draw from, does not hold them. They show only in a sitting and in the review of a finished one. Wrong mock answers do not join the Five or the miss list.
- **Exam conditions:** one question at a time, count and time left in view, no going back, nothing right or wrong until the end. Options carry their place on screen and nothing that marks the right one. Labelled as a fixed-length simulation, not the real adaptive exam.
- **The sitting** is kept in storage (`cissp.mock.v1`) and nowhere else, so a reload, another tab and a closed page all see the same one. It never expires. An answer counts once Next is pressed.
- **The clock** adds up the time between ticks. It runs in a hidden tab and on other pages of the app. A closed page, or a gap of over 60 seconds (the device slept), is a pause: not counted as time, but the result says how many there were.
- **Events:** `mockstart` (item = form, `v` = form version) as soon as a sitting starts, and `mock` once at the end: `x` = `a` (the option picked for each item in form order, as its place in the stored order, 0 is right, `-` for no answer), `v` form version, `s` id of the mockstart, `b` started at, `m` minutes, `p` pauses, `out` time ran out. Its id is `mk` plus the mockstart's id, so ending twice is one event. Both kinds wait for `api` 2. A mock writes no `ans` events.
- **Unseen:** only the earliest start of a form, on any device. Everything else is a repeat.
- **Result:** percent, each domain, the three weakest objectives with lesson links, time, pauses, and a review of every item with why the pick ranks lower. Percentages are rounded down.
- **Readiness**, three rules: (a) the latest countable sitting of each full mock is 75% or more; (b) every domain is at 70% or more over the last 30 days, from the first answer ever given to each check item and from unseen mocks, with at least 10 answers in the domain; (c) 56 of 62 objectives are Retained. A sitting is countable when at least 90% was answered and it is unseen, or a repeat started 60 or more days after the form was last sat. "Ready to book" shows only when all three are met. It never claims to predict a pass.
- **Where it shows:** one quiet line on Today, the resume card for a paused mock, and Mocks, which suggests the half once 31 objectives are Studied and the fulls once 56 are.

Later, if wanted: domain sprints, ordering and matching items, more forms.

### 7. Listen: the audiobook (built)
The learner has the Sybex Official Study Guide, 9th edition, on Audible (written for the 2021 outline). `data/chapters.js` maps its 21 chapters to the 2024 objectives, with running times, and lists the topics the 2024 outline added (GAPS). The Listen page orders unheard chapters by the exam weight they cover times weakness, with a Listened tick and a "Quiz me" check on the chapter's objectives that updates placement. Objective pages show their chapters and flag 2024 topics the book may not cover. Listening does not count toward objective progress; only active study does.

### 8. Sync (built)
Local-first event log in localStorage. With sync on, events go to a Google Sheet through `apps-script/Code.gs` and are merged back by id on every device. The key is in the sync link, opened once per device. `card`, `why`, `day`, `scn`, `mockstart` and `mock` events wait on the device until the script reports `api` 2. Events the script refuses stay on the device, do not block the rest, and are tried again once per launch. Every write to the log first takes in what another tab has written.

## Build phases
| Phase | Scope | State |
|---|---|---|
| P0 | Shell, outline data, sync, checker, PWA | Built |
| P1 | Baseline: self-rate, 124 diagnostic items, placement, heat map, tracker, notes | Built |
| P2 | Refresher for all objectives, Deep tier weakest first, checks, test-out, Today session | Built (Deep tier: weakest objectives so far) |
| P2b | Drills, Recall mode, resume, sequences (first three) | Built |
| P3a | The Five, 40 scheduled cards, mistake tags, time per answer | Built |
| P3s | First scene (the stolen laptop), then the one-week comparison | Built; the learner liked the story, questions made harder on request. Comparison one week after first use |
| P3q | Best of several check questions for 1.4, 1.12 and 5.6, and the 5.6 Deep lesson | Built |
| P3b | Mistake log page and more cards, after the app has been used on 5 separate days | |
| P4 | Mock pool (310 held-out items), three forms, readiness rules | Built |
| P1b | Audiobook chapter map, Listen page, chapter checks | Built |
| P5 | Outside practice scores, note review | |

Content batches follow the learner's baseline: weakest and heaviest domains first.
