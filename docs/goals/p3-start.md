# Goal: opening the app puts the learner on a question, and five answers later the day is done

## Why / who uses it
One learner, on a phone or a laptop, with a few minutes a day. The app should take away the effort of starting: nothing to choose, no backlog to face and a clear finish. This is the first half of P3 in `docs/SPEC.md`; the rest waits until the app has been used on 5 separate days.

## Before the run (a separate step, already done if Status says so)
- **A. Sync script.** `apps-script/Code.gs` accepts any well-formed event kind behind the key, returns `api: 2` from `doGet`, stores an optional `x` object (JSON text) in an extra column, and lists refused ids in `rejected`. Tested, deployed.
- **B. Card sample.** Six sample cards, one of them an ordered list, tried and approved by the learner. Their look and flow are the pattern for the rest.

If Status does not record both as done, stop.

## Terms
- **The Five:** the daily set of 5 items, at `#five`. While the diagnostic is unfinished: 3 unanswered diagnostic items in the order the app already uses, 1 miss, 1 card. After that: 3 cards, 2 misses. A short pool is filled from the others, then from already met questions in Studied objectives. Never the same item twice in a set.
- **Miss:** a question on the app's existing miss list. A missed card is not a miss; it comes back as a card.
- **Card:** `{ id: "card-1.4-01", obj, q, c: [4 options, right one first], why }` or `{ id, obj, q, ord: [steps in order], why }`, in `content/cards.js`.
- **Eligible card:** its objective is Studied, or placed Strong or Rusty (tentative counts).
- **Card schedule:** first right answer: due in 3 days, then 7, 16, 35, and every 35 after. A miss, including "I don't know", brings it back the next local day and restarts at 3. Due cards go first (oldest due first), then never-seen cards, mixing objectives. A card is never shown before its due date, even to fill a set or in "Five more".
- **New event kinds:** `card` (item: card id, `ok`), `why` (item: question or card id, `v` 1 to 4 in the button order of criterion 11, `t`: id of the answer event), `day` (item: local date `YYYY-MM-DD`, written when a Five is finished).

## Done when
"Bot" is `tools/uibot.js`, extended. "Unit" is `node --test tests/`.

| # | Criterion | Check that can fail | Evidence to show |
|---|---|---|---|
| 1 | With a non-empty log and today's set not done, launching the site shows an answerable item at once: no menu, no tap. This holds with no hash and with `#home`, because home-screen icons already installed launch at `#home`. Tapping Today inside the app still opens Today. An empty log shows the baseline start as now; if sync is on and the first pull brings a log, the Five opens. | Bot: all five cases | Bot output, phone screenshot of the first screen |
| 2 | The Five holds the mix defined above, fills short pools, has no duplicates and never includes a `mock` item. With fewer than 5 items it runs with those; with none it opens Today. | Unit: diagnostic unfinished, diagnostic finished, no misses, no eligible card, nearly empty, nothing left | Test names and results |
| 3 | The end screen says "Done for today", gives the right count and lists each item as right or missed, with "Five more" as a secondary button. Launching again that day shows Today with "Done for today" at the top and no primary button beside it. After local midnight a new set starts. | Bot, plus unit with a changed clock | Bot output, screenshots |
| 4 | Closing mid-set and launching again returns to the same item in the same state: a question, a revealed card, a half-tapped ordered card (wrong taps kept), or an answered item before Next. No event is written twice. The set has its own storage key, so a half-done check, drill or chapter quiz survives it, and "Clear this device" removes it. | Bot: reopen in each of the four states, and with a half-done check waiting | Bot output |
| 5 | A half-done set from an earlier local date is dropped at the next launch; its answers still count. A set open across midnight finishes and writes `day` for the date it started. A pull never redraws an item in progress. If a pull brings today's `day` before any item is answered, Today's done state replaces the set. Unanswered items already answered on another device today are skipped. | Unit with a changed clock and simulated pulls | Test results |
| 6 | Questions in the Five ask how sure, or "I don't know", as quizzes do now. Only unanswered diagnostic items count toward placement; misses and fillers are recorded with `v: 1`. Card answers never change placement, Checked or Retained. A miss answered right with "Think so" on a later day leaves the miss list; a filler check item starts no check attempt. | Unit: state before and after, per item kind | Test results |
| 7 | A choice card shows the question alone. Its options are not in the page (not merely hidden) until "Show the options" is tapped. A pick flashes right or wrong on the tapped option at once and shows why. "I don't know" is offered before and after the reveal. Options are shuffled at each showing. | Bot inspects the DOM before and after the tap. Unit: over 200 showings the right option lands in each position at least 25 times | Bot output, screenshots of the three states |
| 8 | An ordered card is answered by tapping steps in order. A wrong tap flashes on that step and makes the card a miss. The tiles never start in the right order. | Bot: one clean run, one with a wrong tap. Unit: 200 starts, none solved | Bot output, screenshot |
| 9 | Cards follow the schedule and eligibility above. No streak, due count, overdue count or backlog total appears on Today, the Five, the end screens or Drills. The number on "Drill my misses" and "N still on your list" go. The exam countdown, studied count and weekly pace stay. | Unit: each interval, a miss, no early showing. Bot: seed 30 misses and 30 cards overdue by 30 days, search those pages for the counts | Test results, search output |
| 10 | `content/cards.js` has exactly 40 cards: at least 3 per domain, at most 2 per objective, at least 5 ordered, none on objectives with a Deep lesson, no duplicate question. | `tools/check.mjs --full` extended with those rules plus: field shape, dashes, question does not contain its answer, right option longest in at most 40% | Checker output, and each new rule failing on its own broken example |
| 11 | On the live screen right after a wrong pick, in every quiz kind and in cards, four optional buttons appear: Didn't know, Misread, Overthought, Picked the technical fix. One tap saves; another tap replaces it. Next never waits for a tag. They do not appear after a right answer, after "I don't know", or in review lists. After a reload on that screen the saved tag shows as selected. | Bot in a check, the Five and a card. Unit: the last tag wins and `t` is the right event id | Bot output, screenshot |
| 12 | `card`, `why` and `day` events are held on the device until the script has reported `api` 2 or higher (remembered across reloads), then sent. Held and refused events are left out of the send queue and the "to sync" count, and cause no error. A batch with refused ids, even 100 at its head, still sends everything else. Refused events stay on the device and are retried at most once per launch. | Unit: a hand-written fake for the old script; for the new one, the real `apps-script/Code.gs` run in a vm with a stubbed spreadsheet. Round trip into an empty second device compares `k, i, v, ok, cf, t, x` | Test results |
| 13 | Every new `ans` and `card` event carries `x.ms`, a positive whole number from first showing to the pick (last tap for ordered). It survives backup export and import, and is shown nowhere. | Unit and bot | Test results |
| 14 | Today's session shows even with objectives unrated. | Unit: one unrated, and only one rated | Test results |
| 15 | In a 390 x 660 frame nothing scrolls sideways in any state. On a choice card's first state "Show the options" is fully visible without scrolling. Every new control is at least 44 px high without relying on `any-pointer:coarse`. Laptop keys: 1 to 4 pick, Enter reveals and goes on. | Bot measures; key events | Bot output, screenshots at 390 x 660 and 1280 px |
| 16 | All 40 cards are accurate, taught in their objective's refresher, and cannot be passed by matching words. | Fresh sonnet facts reviewer quotes the refresher line for each card. Fresh sonnet blind reviewer sees only question and shuffled options, no key, and fails any card that word matching solves or that has two defensible answers. A new reviewer re-checks each changed card. 40 of 40 must pass both; no finding is closed by argument | Verdict table for all 40 |
| 17 | The 14 existing tests and every existing bot step still pass unedited, the checker passes with `--full`, `?v=` numbers are bumped, and SPEC, CONTENT and README describe what was built. | Run all; `git diff` of the tests shows additions only | Output, diff summary |

## Must not change
- Existing event meanings, the `cissp.ev.v1` log format and the 434 existing questions.
- Placement, Checked and Retained rules.
- `apps-script/Code.gs`: a change there needs another deployment.
- `sw.js`, unless the offline copy would miss a new file.

## Out of scope
Cards beyond 40, a mistake log page, time per question on screen, more sequences, new Deep lessons, mock exams, reminders or notifications.

## Decisions already made
- No separate deck to visit: cards live inside the Five.
- App-scored cards, not self-rated.
- Four mistake tags, optional, one tap.
- No streaks, no backlog.
- Response time is saved quietly, with nothing shown.
- A finished run ships to the live site.

## Assumptions
- "Day" is the device's local date.
- "Five more" runs another set of the same mix and does not write a second `day` event.
- Two devices finishing on the same day is harmless: the date counts once.
- After midnight or a launch, `#home` means "launch" only for the first page shown; later it means Today.

## Stop and ask only if
- Status does not show A and B as done.
- A criterion contradicts another or the repo.
- Passing would need an edit to `Code.gs`.

## For the learner's review, live
- Does it feel quick enough to open every day?
- Are the cards at the right difficulty?

## Decision log (filled in during the run)
- A card answered right before its due date (two devices that had not synced) changes nothing in its schedule.
- An item is passed over if any newer answer to it arrived since the set was made, not only one from today. This keeps a card answered elsewhere yesterday from showing early.
- If today is already done on another device but this device's set has answers in it, that set continues.
- "Five more" reopens at launch only if something in it was answered, picked, revealed or tapped; otherwise the day stays done.
- An app left open overnight on Today or the end screen launches again when it is next looked at on a new day.
- Once the day is done, no button on Today is a primary button.
- If the script ever answers without `api`, the new kinds are held again, because the old script would drop them.
- "I don't know" on an ordered card shows no tags, even after a wrong tap.
- A domain's diagnostic keeps only its current feedback screen over a reload (`cissp.fb.v1`), apart from the half-done quiz, so it never replaces one.
- After a tag is tapped, focus moves to Next, so Enter goes on.
- `day` is written on Finish, not on the fifth answer, because an answered item has to come back as it was.
- The topic is hidden until answered for misses, fillers and cards, and shown for diagnostic questions, as those quizzes do now.
- Two of the six approved sample cards (7.4, 1.9) were reworded, because a blind reviewer could pass them by matching words. The other four are unchanged.
- The bot runs through `tools/run-bot.mjs`, since the screenshot tool stops at the first page reload.

## Status (filled in during the run)
- A. Sync script: done 2026-12-27, deployed as version 2. Checked live: `api` 2, all existing rows still load, a resend adds nothing, a wrong key is refused.
- B. Card sample: done 2026-12-27, approved as built (question first, feedback, difficulty). Pattern: branch `card-sample`, route `#cards`. Start the work from that branch; its six cards count toward the 40, and the `#cards` sample page goes once the Five replaces it.
- Built on branch `p3-five`: criteria 1 to 17 all PASS on 2026-12-27. Three final reviews each found one gap (tags lost on a reload in a domain's diagnostic; one Enter counted twice; a check that could not fail); each was fixed, and a fourth fresh reviewer passed all 17.
