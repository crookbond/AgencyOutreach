# Neural Ads Outreach Suite

Two-tool React app for finding and emailing independent media agencies (Social, Programmatic, CTV).

## Tools

| Tool | What it does |
|------|-------------|
| **Agency Scraper** | Loads 101 Cyndx agencies, web-scrapes more from Agency Spotter/Clutch/AdForum, enriches contacts. SQLite via sql.js, persists to localStorage. |
| **Outreach Agent** | Import Excel/CSV, Apollo.io prospect search, Outlook/Graph email sending, per-contact personalization, opt-out footer, send log with CSV + SQLite export. |

## Quick start

```bash
# 1. Install
npm install

# 2. Set up env (keys stay on the server — not in the browser)
cp .env.example .env
# fill in your keys (see below)

# 3. Run (starts API on :3001 and Vite on :3000)
npm run dev
# opens http://localhost:3000
```

## Production

```bash
npm run build
npm start
# serves dist + API on PORT (default 3001)
```

## Keys (.env)

All API keys are read by the Express server from `.env`. Never commit `.env`.

| Variable | Used for |
|----------|----------|
| `ANTHROPIC_API_KEY` | Agency Scraper web search & enrichment |
| `APOLLO_API_KEY` | Outreach Agent prospect search |
| `MS_GRAPH_TOKEN` | Send email via Outlook (Graph API) |
| `MS_SENDER_EMAIL` | Your sending address (shown in setup) |
| `MS_SENDER_NAME` | Sign-off name in templates (`{{sender_name}}`) |

### Anthropic
Get from: https://console.anthropic.com

### Apollo.io
Get from: app.apollo.io → Settings → Integrations → API

### Microsoft Graph token
**Fastest way (token lasts ~1 hour):**
1. Go to https://developer.microsoft.com/en-us/graph/graph-explorer
2. Sign in with your Microsoft/Outlook account
3. Consent to `Mail.Send` permission
4. Copy the access token into `MS_GRAPH_TOKEN` in `.env`
5. Restart `npm run dev`

**For longer campaigns:** register an Azure app with `Mail.Send` delegated permission and use MSAL / device code flow for a refresh token.

## Excel / CSV import

In **Outreach Agent → Prospects**, upload `.xlsx`, `.xls`, or `.csv` with at least an **email** column. Optional columns: first name, last name, company, title — or a single **name** column.

## Project structure

```
├── server/
│   └── index.js              # API proxy (Anthropic, Apollo, Graph)
├── src/
│   ├── components/
│   │   ├── AgencyScraper.jsx
│   │   └── OutreachAgent.jsx
│   ├── lib/
│   │   ├── outreachDb.js     # Shared prospect SQLite helpers
│   │   ├── importProspects.js
│   │   ├── settings.js
│   │   └── sql.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
└── package.json
```

## Data persistence

Both tools use **sql.js** (SQLite in the browser) serialized to `localStorage`. Export `.sqlite` from the UI to open in DB Browser or TablePlus.

**Agency Scraper → Outreach Agent:** use **Export → Push to outreach agent** — contacts are written into the Outreach Agent's prospect database.

## Sending strategy

- Start with Cyndx **Verified** emails first
- Use a 5–10s delay between sends (~300/day Outlook limit for personal accounts)
- Refresh `MS_GRAPH_TOKEN` before campaigns longer than 1 hour
- Mark opt-outs manually in the Send Log tab when someone replies "unsubscribe"
