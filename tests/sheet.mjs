// Runs the real apps-script/Code.gs against a stand-in spreadsheet that, like Sheets, turns
// number-like and date-like text into numbers and dates unless the cell is formatted as text.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const KEY = "k".repeat(64);

export function loadScript({ grid = null, cols = 26, rows = 1000 } = {}) {
  const cells = grid || [], fmt = {};
  let maxR = rows, maxC = cols;
  const store = (r, c, v) => {
    if (r > maxR || c > maxC) throw new Error("outside the grid");
    while (cells.length < r) cells.push([]);
    if (typeof v === "string" && fmt[r + "," + c] !== "@") {
      if (/^=/.test(v)) v = "#FORMULA";
      else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v);
      else if (/^\d{4}-\d{2}-\d{2}$/.test(v)) v = new Date(v);
    }
    cells[r - 1][c - 1] = v;
  };
  const sheet = {
    getLastRow: () => cells.length, getMaxRows: () => maxR, getMaxColumns: () => maxC,
    insertRowsAfter: (_, n) => { maxR += n; }, insertColumnsAfter: (_, n) => { maxC += n; },
    appendRow: a => { const r = cells.length + 1; a.forEach((v, i) => store(r, i + 1, v)); }, setFrozenRows() {},
    getRange: (r, c, h = 1, w = 1) => ({
      getValues: () => { if (r + h - 1 > maxR || c + w - 1 > maxC) throw new Error("outside the grid"); return Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => { const v = (cells[r - 1 + i] || [])[c - 1 + j]; return v === undefined ? "" : v; })); },
      getValue() { return this.getValues()[0][0]; }, setValue: v => store(r, c, v),
      setNumberFormat: f => { for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) fmt[(r + i) + "," + (c + j)] = f; },
      setValues: vs => vs.forEach((row, i) => row.forEach((v, j) => store(r + i, c + j, v)))
    })
  };
  let made = !!grid;
  const ss = { getSheetByName: () => (made ? sheet : null), insertSheet: () => { made = true; return sheet; } };
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => KEY, setProperty() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ss }, LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: s => ({ setMimeType: () => s }) }, Logger: { log() {} }, Date
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(here, "apps-script/Code.gs"), "utf8"), ctx);
  return {
    cells,
    post: (events, key = KEY) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ key, events }) } })),
    get: (key = KEY) => JSON.parse(ctx.doGet({ parameter: { key } }))
  };
}
