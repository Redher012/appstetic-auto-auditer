# Auto Auditer (AppStetic)

Automated website audit tool. Enter a URL, generate an audit (PageSpeed + crawler + AI), preview and edit the JSON, and save audits locally as JSON files.

## Features

- **Generate audit**: Enter a website URL and language (BG/EN). The app runs Google PageSpeed Insights, crawls the site with Puppeteer, and uses OpenAI to produce a structured audit report.
- **Preview + JSON editor**: View the audit report and edit the raw JSON. Optional AI-assisted edits via instructions.
- **Save locally**: Audits are stored in `data/audits/` as one JSON file per domain (e.g. `appstetic.json`).
- **Manage**: List, view, edit, delete audits and copy shareable links to the read-only preview.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Environment variables (create `.env.local` in the project root):

   - **`OPENAI_API_KEY`** (required for audit generation and AI edit): Your OpenAI API key.
   - **`PSI_API_KEY`** (optional): Google PageSpeed Insights API key. If omitted, requests use the public quota and may hit limits.

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Routes

- **`/`** – Home: enter URL → run audit → preview + JSON editor + “Save to local”.
- **`/?edit=<id>`** – Load an existing audit by ID and edit (same UI as after generate).
- **`/audit/<id>`** – Read-only public preview of a saved audit.
- **`/manage`** – List saved audits, view / edit / delete, copy link.

## Data

- Audits are stored under **`data/audits/`** (e.g. `data/audits/appstetic.json`). This folder is in `.gitignore`.
- PageSpeed cache is under **`.cache/pagespeed/`** (also ignored).

Logic and structure are adapted from the sift.bg audit flow; this project uses local JSON files instead of a database.
