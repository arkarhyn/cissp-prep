# CISSP Prep

A personal CISSP study site: baseline yourself, study the objectives where you are weakest, write each one in your own words, track progress, then drill with quizzes and mock exams. Built on the ISC2 CISSP exam outline effective 15 April 2024. All study content is original; see [docs/CONTENT.md](docs/CONTENT.md). Design: [docs/SPEC.md](docs/SPEC.md).

Plain files, no build step: `index.html`, `styles.css`, `app.js`, `data/outline.js` (domains and objectives), `data/chapters.js` (audiobook chapters mapped to objectives), `data/sequences.js` (ordered processes to drill), `content/*.js` (lessons and recall cards), `questions/*.js`, `data/forms.js` (the three mock exams). Opening the site goes straight to a set of five items; five answers later the day is done. It also works when `index.html` is opened directly.

The mock exams use questions kept out of everything else (`questions/mock-d*.js`). If you plan to sit them, do not read those files.

## Sync between phone and computer (once, about 5 minutes)

Without this, progress is saved in each browser separately. With it, ratings, answers, notes and progress live in a Google Sheet you own, and every device merges them.

1. Go to <https://sheets.new> and name the sheet "CISSP Prep sync".
2. **Extensions → Apps Script**. Replace everything in `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs). Save.
3. **Deploy → New deployment**, gear icon → **Web app**. Execute as **Me**, Who has access **Anyone**. **Deploy**, and approve the permissions prompt (Google warns because the script is yours and unverified: Advanced → Go to project).
4. Back in the editor, choose **setup** in the function list at the top and click **Run**. The execution log prints your **sync link**.
5. Open the sync link once on this computer. For a phone or another computer: on a connected device, **Settings → Connect another device** shows a QR code; scan it with the new device's camera. Keep link and code private: they hold the key.

A device that already syncs asks before it follows a link to a different Sheet. After the change, its whole history goes to the new one.

If you set up the Sheet with an older `Code.gs`, paste the current one and publish a new version once. From then on new kinds of progress sync without touching the script.

Lost a device? Run **rotateKey** in the editor and open the new link on the devices you keep. After editing `Code.gs`, use **Deploy → Manage deployments → Edit → Version: New version** so the URL stays the same.

## Hosting

GitHub Pages from the `main` branch root. Bump the `?v=` numbers on the script and stylesheet tags in `index.html` whenever those files change, so browsers load the new copy.

## Checking content

```
node tools/check.mjs --full
```
must report 0 errors before a commit. It also prints the make-up of each mock exam.

```
node tools/mock-review.mjs status
```
shows whether every mock question, as it stands now, has passed its three reviews.

## Checking the app

```
node --test tests/
```
replays event logs through the real `app.js`, with a movable clock and the real sync script on a stand-in Sheet.

```
node tools/run-bot.mjs
```
clicks through the site (`tools/uibot.js`) in headless Edge or Chrome at laptop and phone size, page reloads included, then sits whole mock exams (`tools/mockbot.mjs`), and prints PASS or FAIL. One browser runs at a time. `--mocks` runs only the mock steps. It never touches a real Sheet.
