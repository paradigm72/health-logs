// Health Log backend — a single Apps Script Web App that reads/writes two
// separate spreadsheets by ID, selected by the `person` request field.
//
// SETUP (see ../SETUP.md for the full walkthrough):
//   1. Paste this whole file into a new standalone Apps Script project.
//   2. Fill in the two spreadsheet IDs below (the long ID in each sheet's URL).
//   3. Project Settings -> Script Properties -> add a property named SECRET
//      with a random value (e.g. `openssl rand -hex 16` on your Mac). Never
//      put the real value in this file — it stays out of the git repo this way.
//   4. Deploy -> New deployment -> Web app. Execute as: Me. Who has access: Anyone.
//   5. Copy the deployment URL into config.js in the PWA.
//
// Each target sheet has TWO header rows. Row 1 holds a merged "group"
// label spanning several sub-columns (e.g. "Medication" over Bupropion/
// Mirtazapine/Propanolol); row 2 holds each sub-column's own label. A
// column with no group just has its label in whichever row it happens to
// sit in — row 2 for some (Date, Caffeine), row 1 for others (Despair
// Level, School Results) — buildHeaderMap_ checks both. Column identity
// for reads/writes is "Group|Sub" (or just the label when there's no
// group), matching the `header` arrays defined per field in app.js.

const SHEET_IDS = {
  me: 'PASTE_YOUR_SPREADSHEET_ID_HERE',
  daughter: 'PASTE_DAUGHTERS_SPREADSHEET_ID_HERE',
};

const DATE_HEADER_KEY = 'Date';
const HEADER_ROW_GROUP = 1;
const HEADER_ROW_SUB = 2;
const DATA_START_ROW = 3;

function getSecret_() {
  return PropertiesService.getScriptProperties().getProperty('SECRET') || '';
}

function checkToken_(token) {
  const secret = getSecret_();
  return !!secret && token === secret;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet_(personKey) {
  const id = SHEET_IDS[personKey];
  if (!id) throw new Error(`Unknown person: ${personKey}`);
  return SpreadsheetApp.openById(id).getSheets()[0];
}

// Returns { key -> 1-based column index } using the two header rows.
// Group membership is read from row 1's actual merged-cell ranges (not
// guessed by forward-filling blanks), so ungrouped single columns next to
// a grouped section are never mistakenly folded into that group.
function buildHeaderMap_(sheet) {
  const lastCol = sheet.getLastColumn();
  const groupRow = sheet.getRange(HEADER_ROW_GROUP, 1, 1, lastCol).getValues()[0];
  const subRow = sheet.getRange(HEADER_ROW_SUB, 1, 1, lastCol).getValues()[0];

  // Column -> group label, but only for columns actually spanned by a
  // multi-column horizontal merge in row 1 (a true group header). A
  // single-column (possibly vertically-merged) row-1 label doesn't count —
  // that's handled as a solo column below instead.
  const colToGroup = {};
  sheet.getRange(HEADER_ROW_GROUP, 1, 1, lastCol).getMergedRanges().forEach((range) => {
    if (range.getNumColumns() < 2) return;
    const label = String(range.getValue() || '').trim();
    if (!label) return;
    const startCol = range.getColumn();
    for (let c = startCol; c < startCol + range.getNumColumns(); c++) {
      colToGroup[c] = label;
    }
  });

  const map = {};
  for (let i = 0; i < lastCol; i++) {
    const colIndex1 = i + 1;
    const subCell = String(subRow[i] || '').trim();
    const group = colToGroup[colIndex1];
    if (subCell) {
      // Row 2 holds this column's own label; row 1 (if any) is its group.
      map[group ? `${group}|${subCell}` : subCell] = colIndex1;
    } else if (!group) {
      // No row-2 label and not part of a column group: row 1's text is
      // this column's whole label (e.g. "Despair Level", "School Results").
      const soloLabel = String(groupRow[i] || '').trim();
      if (soloLabel) map[soloLabel] = colIndex1;
    }
  }
  return map;
}

function doGet(e) {
  try {
    const { action, person, date, token } = e.parameter;
    if (!checkToken_(token)) return jsonResponse_({ error: 'Unauthorized' });

    if (action === 'people') {
      // Display names live only here (the spreadsheet's own title), never
      // in the public frontend code — see app.js's loadPersonLabels().
      const people = {};
      for (const key in SHEET_IDS) {
        people[key] = SpreadsheetApp.openById(SHEET_IDS[key]).getName();
      }
      return jsonResponse_({ people });
    }

    const sheet = getSheet_(person);
    const headerMap = buildHeaderMap_(sheet);
    const row = findRowForDate_(sheet, headerMap, date);
    if (row === -1) return jsonResponse_({ found: false });

    const lastCol = sheet.getLastColumn();
    const values = sheet.getRange(row, 1, 1, lastCol).getValues()[0];
    const data = {};
    for (const key in headerMap) {
      const val = values[headerMap[key] - 1];
      data[key] = val instanceof Date ? formatDate_(val) : val;
    }
    return jsonResponse_({ found: true, data });
  } catch (err) {
    return jsonResponse_({ error: String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const { person, date, token, data } = body;
    if (!checkToken_(token)) return jsonResponse_({ error: 'Unauthorized' });
    const sheet = getSheet_(person);
    const headerMap = buildHeaderMap_(sheet);
    if (!headerMap[DATE_HEADER_KEY]) throw new Error('Sheet has no "Date" column in row 2');

    let row = findRowForDate_(sheet, headerMap, date);
    let action;
    if (row === -1) {
      row = sheet.getLastRow() + 1;
      if (row < DATA_START_ROW) row = DATA_START_ROW;
      action = 'created';
    } else {
      action = 'updated';
    }

    sheet.getRange(row, headerMap[DATE_HEADER_KEY]).setValue(parseDate_(date));
    for (const key in data) {
      const col = headerMap[key];
      if (!col) continue; // unknown field — sheet header may have changed; skip rather than misplace
      sheet.getRange(row, col).setValue(data[key]);
    }
    return jsonResponse_({ ok: true, action });
  } catch (err) {
    return jsonResponse_({ error: String(err) });
  }
}

function findRowForDate_(sheet, headerMap, dateStr) {
  const dateCol = headerMap[DATE_HEADER_KEY];
  if (!dateCol) return -1;
  const lastRow = sheet.getLastRow();
  if (lastRow < DATA_START_ROW) return -1;
  const values = sheet.getRange(DATA_START_ROW, dateCol, lastRow - DATA_START_ROW + 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    const cell = values[i][0];
    const normalized = cell instanceof Date ? formatDate_(cell) : String(cell || '').trim();
    if (normalized === dateStr) return DATA_START_ROW + i;
  }
  return -1;
}

function formatDate_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function parseDate_(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}
