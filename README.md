# Multiverse Financial Ledger (v2.1)

A redesigned internal finance dashboard for MultiVerse Group. Feature parity with [multiverse-finance v2](https://multiverse-finance.vercel.app/v2.html), with improved layout, accessibility, and motion (Emil Kowalski design-engineering principles).

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (default `http://localhost:5173`).

## Deploy

```bash
npm run build
```

Upload the `dist/` folder to Vercel, or connect this repo and set the build command to `npm run build` with output directory `dist`.

## Sync & PIN

Uses the same Google Apps Script bridge as v2. Set `VITE_SYNC_URL` if you use a different endpoint. In the app, use **Overview → Set secret** and the shared PIN flow.

## Backup

Overview → **Export backup** / **Import backup** (JSON). Data is also stored under `mvg_local_v2` in the browser (falls back to `mvg_local_v1`).