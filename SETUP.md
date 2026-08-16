# Setup

## 1. Confirm sheet structure

Each target sheet needs two header rows:
- **Row 1**: group labels, merged across their sub-columns (blank for ungrouped columns).
- **Row 2**: individual column labels (must include a column literally labeled `Date`).
- **Row 3 onward**: data.

`app.js`'s `PEOPLE` config and `apps-script/Code.gs` both assume this shape. If your real sheets differ (different row numbers, different exact header text), update `HEADER_ROW_GROUP` / `HEADER_ROW_SUB` / `DATA_START_ROW` in `Code.gs` and the `header` arrays in `app.js` to match before relying on this.

## 2. Create the Apps Script project

1. Go to [script.google.com](https://script.google.com) → New project.
2. Delete the default code, paste in the full contents of `apps-script/Code.gs`.
3. Fill in `SHEET_IDS.me` and `SHEET_IDS.daughter` — the long ID in each spreadsheet's URL (`https://docs.google.com/spreadsheets/d/<THIS PART>/edit`). The app's person-picker buttons show each spreadsheet's own **title** (via Google Drive, not any header cell), fetched at load time — rename the file if you want a different label; nothing needs to change in the code.
4. Project Settings (gear icon) → Script Properties → **Add script property**: name `SECRET`, value a random token, e.g. generate one with:
   ```bash
   openssl rand -hex 16
   ```
   This is the only place the real secret lives on the backend — it's never written into `Code.gs` itself, so the file stays safe to commit to a public repo.
5. Deploy → New deployment → type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy, and copy the resulting URL.

## 3. Wire up the frontend

Paste the deployed URL into `config.js` as `APPS_SCRIPT_URL`.

## 4. Push to GitHub and enable Pages

This repo has been `git init`'d and committed locally only — no remote was created and nothing was pushed. From your own GitHub account:

```bash
gh repo create health-logs --public --source=. --remote=origin --push
```

(or create the repo in the GitHub UI and `git push -u origin main` yourself), then enable **GitHub Pages** for it (Settings → Pages → Deploy from branch → `main` / root).

## 5. Install on your iPhone

1. Open the GitHub Pages URL in Safari.
2. You'll be prompted once for the access token — copy it from wherever you generated it in step 2 (Universal Clipboard between your Mac and iPhone makes this a straight copy/paste) and paste it in. It's saved in the browser's local storage after that, so this only happens once.
3. Tap Share → **Add to Home Screen**.
4. Open it from the home screen icon going forward — it runs standalone, no Safari chrome.
