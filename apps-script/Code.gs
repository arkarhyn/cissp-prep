/**
 * CISSP Prep sync. Keeps the site's event log in a Google Sheet so the phone
 * and the computer share ratings, answers, notes and progress.
 *
 * Setup (once, about 5 minutes; README has the clicks):
 *  1. New Google Sheet > Extensions > Apps Script > paste this file > Save.
 *  2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *  3. Back in the editor, pick `setup` in the function list and Run it. It makes
 *     the secret key and prints your sync link in the execution log.
 *  4. Open the sync link once on each device (or paste it in the site's Settings).
 * After editing this file: Deploy > Manage deployments > Edit > Version: New version
 * (keeps the same /exec URL and key).
 *
 * The /exec URL is reachable by anyone, so:
 *  - every read and write must carry the secret key (Script Properties: KEY);
 *  - text a spreadsheet would read as a formula is stored as plain text;
 *  - only well-formed kinds and items are accepted; sizes are capped;
 *  - each event has an id, and an id already in the sheet is skipped, so a retry
 *    never adds a row twice.
 * New kinds of event need no change here: any short lowercase kind with a plain item
 * is stored, and extra fields travel in `x` (a small object, kept as JSON text).
 * `api` tells the site what this version can do.
 * To revoke a lost device: run `rotateKey`, then open the new sync link on the
 * devices you keep.
 */
const SITE = "https://arkarhyn.github.io/cissp-prep/";
const TAB = "Events";
const HEAD = ["When", "Kind", "Item", "Val", "Ok", "Conf", "Text", "Id", "At", "X"];
const API = 2;

const OBJ_RE = /^[1-8]\.\d{1,2}$/;
// These kinds have a fixed item shape. Any other kind only has to match KIND_RE and ANY_ITEM_RE.
const ITEM_RE = {
  rate: OBJ_RE,
  note: OBJ_RE,
  st: OBJ_RE,
  ans: /^(diag|chk|mock)-[1-8]\.\d{1,2}-[a-z0-9]{1,4}$/,
  top: /^[1-8]\.\d{1,2}#\d{1,2}$/,
  cfg: /^(exam|sheet)$/,
  ch: /^\d{1,2}$/
};
const KIND_RE = /^[a-z]{2,12}$/;
const ANY_ITEM_RE = /^[A-Za-z0-9][A-Za-z0-9._#:-]{0,63}$/;
const MAX_BODY = 400000;
const MAX_EVENTS = 200;
const MAX_TEXT = 5000;
const MAX_X = 1000;
const ID_RE = /^[a-z0-9]{8,40}$/;

function key_() { return PropertiesService.getScriptProperties().getProperty("KEY") || ""; }
function keyOk_(k) { const want = key_(); return !!want && typeof k === "string" && k === want; }

function newKey_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""); }

function setup() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty("KEY")) p.setProperty("KEY", newKey_());
  tab_();
  printLink_();
}
function rotateKey() {
  PropertiesService.getScriptProperties().setProperty("KEY", newKey_());
  printLink_();
}
function printLink_() {
  const url = ScriptApp.getService().getUrl();
  if (!url || !/\/exec$/.test(url)) {
    Logger.log("Deploy the web app first (Deploy > New deployment > Web app), then run setup again.");
    return;
  }
  Logger.log("Your sync link (keep it private; open it once on each device):\n" + SITE + "#sync=" + encodeURIComponent(url + "|" + key_()));
}

function tab_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  // Sheets made before a column was added get it here.
  const short = HEAD.length - sh.getMaxColumns();
  if (short > 0) sh.insertColumnsAfter(sh.getMaxColumns(), short);
  if (sh.getRange(1, HEAD.length).getValue() !== HEAD[HEAD.length - 1]) sh.getRange(1, HEAD.length).setValue(HEAD[HEAD.length - 1]);
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// A leading apostrophe makes Sheets keep text as-is, never as a formula.
function plain_(s, max) {
  s = String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function unplain_(s) { s = String(s); return s.charAt(0) === "'" ? s.slice(1) : s; }
function int_(v, lo, hi) {
  if (v === undefined || v === null || v === "") return "";
  const n = Math.round(Number(v));
  return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : "";
}
function has_(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function shapeOk_(kind, item) {
  return has_(ITEM_RE, kind) ? ITEM_RE[kind].test(item) : KIND_RE.test(kind) && ANY_ITEM_RE.test(item);
}
// Extra fields as JSON text. Null means they were sent but cannot be kept.
function packX_(x) {
  if (x === undefined || x === null) return "";
  if (typeof x !== "object" || Array.isArray(x)) return null;
  const s = JSON.stringify(x);
  return s === "{}" ? "" : s.length > MAX_X ? null : s;
}
function unpackX_(s) { try { return s ? JSON.parse(String(s)) : ""; } catch (err) { return ""; } }

function doPost(e) {
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    const raw = e && e.postData ? String(e.postData.contents || "") : "";
    if (!raw || raw.length > MAX_BODY) return json_({ ok: false, error: "size" });
    const body = JSON.parse(raw);
    if (!keyOk_(body.key)) return json_({ ok: false, error: "key" });
    const events = Array.isArray(body.events) ? body.events.slice(0, MAX_EVENTS) : [];

    lock.waitLock(10000);
    locked = true;
    const sh = tab_();
    const last = sh.getLastRow();
    const seen = {};
    if (last > 1) sh.getRange(2, 8, last - 1, 1).getValues().forEach(function (r) { if (r[0]) seen[String(r[0])] = true; });

    const now = Date.now();
    const rows = [], done = [], rejected = [];
    let skipped = 0;
    events.forEach(function (ev) {
      ev = ev || {};
      const id = String(ev.id || "");
      if (!ID_RE.test(id)) { skipped++; rejected.push(id.slice(0, 80)); return; }
      done.push(id); // saved, duplicate or refused: the site may stop resending it. Refused ones are also in `rejected`.
      if (seen[id]) return;
      const kind = String(ev.k || ""), item = String(ev.i || ""), known = has_(ITEM_RE, kind), x = packX_(ev.x);
      if (!shapeOk_(kind, item) || x === null) { skipped++; rejected.push(id); return; }
      let at = Number(ev.at);
      if (!(at > 1.7e12 && at < now + 864e5)) at = now;
      const text = !known || kind === "note" || kind === "cfg" || kind === "ans" ? plain_(ev.t, MAX_TEXT) : "";
      rows.push([new Date(at), kind, item, int_(ev.v, known ? 0 : -1e9, known ? 9 : 1e9), int_(ev.ok, 0, 1), int_(ev.cf, -1, 2), text, id, at, x]);
      seen[id] = true;
    });
    if (rows.length) {
      const need = last + rows.length - sh.getMaxRows();
      if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), need + 500); // never write past the grid
      // Item and Text stay text: otherwise Sheets reads objective "1.10" as the number 1.1.
      sh.getRange(last + 1, 3, rows.length, 1).setNumberFormat("@");
      sh.getRange(last + 1, 7, rows.length, 1).setNumberFormat("@");
      sh.getRange(last + 1, 10, rows.length, 1).setNumberFormat("@");
      sh.getRange(last + 1, 1, rows.length, HEAD.length).setValues(rows);
    }
    return json_({ ok: true, api: API, added: rows.length, skipped: skipped, done: done, rejected: rejected });
  } catch (err) {
    return json_({ ok: false, error: "bad request" });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function doGet(e) {
  const k = e && e.parameter ? e.parameter.key : "";
  if (!keyOk_(k)) return json_({ ok: false, error: "key" });
  const sh = tab_();
  const n = sh.getLastRow() - 1;
  const values = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [];
  const rows = values.map(function (r) {
    const at = Number(r[8]) || (r[0] instanceof Date ? r[0].getTime() : 0);
    return [at, String(r[1]), String(r[2]), r[3], r[4], r[5], unplain_(r[6]), String(r[7]), unpackX_(r[9])];
  });
  return json_({ ok: true, api: API, rows: rows });
}
