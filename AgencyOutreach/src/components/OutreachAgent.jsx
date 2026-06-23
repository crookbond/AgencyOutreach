import { useState, useEffect, useRef, useCallback } from "react";
import {
  initOutreachDB,
  dbAll,
  dbRun,
  persistOutreachDB,
  addProspects,
} from "../lib/outreachDb.js";
import { loadSqlJs } from "../lib/sql.js";
import { parseSpreadsheetFile } from "../lib/importProspects.js";
import { loadSettings, saveSettings } from "../lib/settings.js";

// ── Styles ──────────────────────────────────────────────────────────────────

const css = `
  .na-app { font-family: var(--font-sans); font-size: 15px; color: var(--color-text-primary); padding: 1.5rem 0; }
  .na-tabs { display: flex; border-bottom: 0.5px solid var(--color-border-tertiary); margin-bottom: 1.5rem; }
  .na-tab { padding: 10px 18px; font-size: 14px; cursor: pointer; background: none; border: none; border-bottom: 2px solid transparent; color: var(--color-text-secondary); transition: all 0.15s; }
  .na-tab.active { color: var(--color-text-primary); border-bottom-color: var(--color-text-primary); }
  .na-tab:hover:not(.active) { color: var(--color-text-primary); }
  .na-card { background: var(--color-background-primary); border: 0.5px solid var(--color-border-tertiary); border-radius: var(--border-radius-lg); padding: 1.25rem; margin-bottom: 1rem; }
  .na-field { margin-bottom: 1rem; }
  .na-label { display: block; font-size: 13px; color: var(--color-text-secondary); margin-bottom: 6px; }
  .na-input { width: 100%; padding: 8px 12px; border: 0.5px solid var(--color-border-tertiary); border-radius: var(--border-radius-md); font-size: 14px; background: var(--color-background-primary); color: var(--color-text-primary); }
  .na-textarea { width: 100%; padding: 8px 12px; border: 0.5px solid var(--color-border-tertiary); border-radius: var(--border-radius-md); font-size: 14px; background: var(--color-background-primary); color: var(--color-text-primary); resize: vertical; min-height: 80px; }
  .na-btn { padding: 8px 16px; border: 0.5px solid var(--color-border-secondary); border-radius: var(--border-radius-md); font-size: 14px; cursor: pointer; background: var(--color-background-primary); color: var(--color-text-primary); transition: background 0.1s; }
  .na-btn:hover { background: var(--color-background-secondary); }
  .na-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .na-btn-primary { background: #185FA5; color: #fff; border-color: #185FA5; }
  .na-btn-primary:hover { background: #0C447C; }
  .na-btn-sm { padding: 5px 12px; font-size: 13px; }
  .na-btn-danger { background: var(--color-background-danger); color: var(--color-text-danger); border-color: var(--color-border-danger); }
  .na-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  .na-row3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }
  .na-metric { background: var(--color-background-secondary); border-radius: var(--border-radius-md); padding: 1rem; text-align: center; }
  .na-metric-val { font-size: 24px; font-weight: 500; }
  .na-metric-lbl { font-size: 13px; color: var(--color-text-secondary); margin-top: 4px; }
  .na-badge { display: inline-block; font-size: 12px; padding: 3px 10px; border-radius: var(--border-radius-md); white-space: nowrap; }
  .na-badge-success { background: var(--color-background-success); color: var(--color-text-success); }
  .na-badge-warn { background: var(--color-background-warning); color: var(--color-text-warning); }
  .na-badge-info { background: var(--color-background-info); color: var(--color-text-info); }
  .na-badge-gray { background: var(--color-background-secondary); color: var(--color-text-secondary); }
  .na-badge-danger { background: var(--color-background-danger); color: var(--color-text-danger); }
  .na-alert { padding: 10px 14px; border-radius: var(--border-radius-md); font-size: 13px; margin-bottom: 1rem; }
  .na-alert-info { background: var(--color-background-info); color: var(--color-text-info); }
  .na-alert-success { background: var(--color-background-success); color: var(--color-text-success); }
  .na-alert-danger { background: var(--color-background-danger); color: var(--color-text-danger); }
  .na-section-title { font-size: 12px; font-weight: 500; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.75rem; }
  .na-prospect-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 0.5px solid var(--color-border-tertiary); }
  .na-prospect-row:last-child { border-bottom: none; }
  .na-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--color-background-info); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 500; color: var(--color-text-info); flex-shrink: 0; }
  .na-prospect-info { flex: 1; min-width: 0; }
  .na-prospect-name { font-size: 14px; font-weight: 500; }
  .na-prospect-meta { font-size: 12px; color: var(--color-text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .na-log-row { display: flex; align-items: flex-start; gap: 12px; padding: 10px 0; border-bottom: 0.5px solid var(--color-border-tertiary); }
  .na-log-row:last-child { border-bottom: none; }
  .na-log-time { font-size: 12px; color: var(--color-text-secondary); white-space: nowrap; min-width: 90px; }
  .na-log-body { flex: 1; font-size: 13px; }
  .na-log-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
  .na-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 5px; }
  .na-dot-sent { background: #1D9E75; }
  .na-dot-failed { background: #E24B4A; }
  .na-dot-optout { background: #888780; }
  .na-dot-queued { background: #EF9F27; }
  .na-preview { background: var(--color-background-secondary); border-radius: var(--border-radius-md); padding: 1rem; font-size: 13px; line-height: 1.7; white-space: pre-wrap; max-height: 220px; overflow-y: auto; }
  .na-split { display: flex; gap: 1rem; align-items: flex-start; }
  .na-split-main { flex: 1; min-width: 0; }
  .na-split-side { width: 210px; flex-shrink: 0; }
  .na-empty { text-align: center; padding: 2rem; color: var(--color-text-secondary); font-size: 14px; }
  .na-db-bar { display: flex; align-items: center; gap: 8px; background: var(--color-background-secondary); border-radius: var(--border-radius-md); padding: 8px 12px; font-size: 13px; color: var(--color-text-secondary); margin-bottom: 1rem; }
  .na-db-dot { width: 8px; height: 8px; border-radius: 50%; background: #1D9E75; flex-shrink: 0; }
  .na-filter-row { display: flex; gap: 8px; margin-bottom: 1rem; flex-wrap: wrap; }
  .na-spin { display: inline-block; width: 13px; height: 13px; border: 2px solid currentColor; border-top-color: transparent; border-radius: 50%; animation: na-spin 0.7s linear infinite; vertical-align: -2px; margin-right: 5px; }
  @keyframes na-spin { to { transform: rotate(360deg); } }
  .na-tbl { width: 100%; border-collapse: collapse; font-size: 13px; }
  .na-tbl th { text-align: left; padding: 6px 10px; font-weight: 500; color: var(--color-text-secondary); border-bottom: 0.5px solid var(--color-border-tertiary); font-size: 12px; }
  .na-tbl td { padding: 8px 10px; border-bottom: 0.5px solid var(--color-border-tertiary); vertical-align: middle; }
  .na-tbl tr:last-child td { border-bottom: none; }
  .na-scroll { overflow-x: auto; }
`;

// ── Main component ───────────────────────────────────────────────────────────

export default function NeuralAdsAgent() {
  const saved = loadSettings();
  const [tab, setTab] = useState("setup");
  const [dbReady, setDbReady] = useState(false);
  const dbRef = useRef(null);
  const stopRef = useRef(false);
  const fileInputRef = useRef(null);

  // env config from server
  const [envConfig, setEnvConfig] = useState({
    hasAnthropic: false,
    hasApollo: false,
    hasGraph: false,
    senderEmail: "",
    senderName: "",
  });
  const [optoutText, setOptoutText] = useState(saved.optoutText);
  const [setupAlert, setSetupAlert] = useState(null);

  // prospects search
  const [searchTitle, setSearchTitle] = useState(saved.searchTitle);
  const [searchIndustry, setSearchIndustry] = useState(saved.searchIndustry);
  const [searchSize, setSearchSize] = useState(saved.searchSize);
  const [searchLimit, setSearchLimit] = useState(saved.searchLimit);
  const [searchKeywords, setSearchKeywords] = useState(saved.searchKeywords);
  const [searchCity, setSearchCity] = useState(saved.searchCity);
  const [searchLoading, setSearchLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [prospectsAlert, setProspectsAlert] = useState(null);
  const [prospects, setProspects] = useState([]);
  const [prospectFilter, setProspectFilter] = useState("all");

  // campaign
  const [subject, setSubject] = useState(saved.subject);
  const [body, setBody] = useState(saved.body);
  const [sendDelay, setSendDelay] = useState(saved.sendDelay);
  const [sending, setSending] = useState(false);
  const [campaignAlert, setCampaignAlert] = useState(null);
  const [preview, setPreview] = useState(null);

  // log
  const [logRows, setLogRows] = useState([]);
  const [logFilter, setLogFilter] = useState("all");
  const [logStats, setLogStats] = useState({ sent: 0, failed: 0, optout: 0 });

  useEffect(() => {
    fetch("/api/config")
      .then(r => r.json())
      .then(setEnvConfig)
      .catch(() => {});
  }, []);

  // ── Init SQLite ────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const SQL = await loadSqlJs();
      const stored = localStorage.getItem("neural_ads_db");
      let db;
      if (stored) {
        try {
          const buf = Uint8Array.from(atob(stored), c => c.charCodeAt(0));
          db = new SQL.Database(buf);
        } catch {
          db = initOutreachDB(SQL);
        }
      } else {
        db = initOutreachDB(SQL);
      }
      dbRef.current = db;
      setDbReady(true);
      loadProspectsFromDB(db);
      loadLogFromDB(db);
    })();
  }, []);

  useEffect(() => {
    const reload = async () => {
      const SQL = await loadSqlJs();
      const stored = localStorage.getItem("neural_ads_db");
      if (!stored) return;
      try {
        const buf = Uint8Array.from(atob(stored), c => c.charCodeAt(0));
        const db = new SQL.Database(buf);
        dbRef.current = db;
        loadProspectsFromDB(db);
        loadLogFromDB(db);
      } catch { /* ignore */ }
    };
    window.addEventListener("outreach-db-updated", reload);
    return () => window.removeEventListener("outreach-db-updated", reload);
  }, []);

  const persistDB = useCallback(() => {
    if (!dbRef.current) return;
    persistOutreachDB(dbRef.current);
  }, []);

  function loadProspectsFromDB(db) {
    const rows = dbAll(db, "SELECT * FROM prospects ORDER BY added_at DESC");
    setProspects(rows);
  }

  function loadLogFromDB(db) {
    const rows = dbAll(db, "SELECT * FROM send_log ORDER BY id DESC");
    setLogRows(rows);
    setLogStats({
      sent: rows.filter(r => r.status === "sent").length,
      failed: rows.filter(r => r.status === "failed").length,
      optout: rows.filter(r => r.status === "optout").length,
    });
  }

  // ── Setup ──────────────────────────────────────────────────────────────────
  function saveSetup() {
    saveSettings({ optoutText, subject, body, sendDelay, searchTitle, searchIndustry, searchSize, searchLimit, searchKeywords, searchCity });
    if (!envConfig.hasApollo || !envConfig.hasGraph) {
      setSetupAlert({ type: "danger", msg: "Copy .env.example to .env and set APOLLO_API_KEY and MS_GRAPH_TOKEN, then restart npm run dev." });
      return;
    }
    setSetupAlert({ type: "success", msg: "Templates saved. Import a spreadsheet or search Apollo in Prospects." });
  }

  async function handleFileImport(e) {
    const file = e.target.files?.[0];
    if (!file || !dbRef.current) return;
    setImportLoading(true);
    setProspectsAlert(null);
    try {
      const { contacts, errors } = await parseSpreadsheetFile(file);
      const db = dbRef.current;
      const { added, skipped } = addProspects(db, contacts);
      persistDB();
      loadProspectsFromDB(db);
      const errNote = errors.length ? ` ${errors.length} row(s) skipped.` : "";
      setProspectsAlert({
        type: added ? "success" : "danger",
        msg: added
          ? `Imported ${added} contact(s) from ${file.name} (${skipped} duplicates skipped).${errNote}`
          : `No new contacts imported.${errNote} ${errors[0] || ""}`,
      });
    } catch (err) {
      setProspectsAlert({ type: "danger", msg: `Import failed: ${err.message}` });
    }
    setImportLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ── Prospect Search ────────────────────────────────────────────────────────
  async function searchProspects() {
    if (!envConfig.hasApollo) {
      setProspectsAlert({ type: "danger", msg: "Set APOLLO_API_KEY in .env and restart the server." });
      return;
    }
    setSearchLoading(true);
    setProspectsAlert(null);
    const [empMin, empMax] = searchSize.split(",");
    const titles = searchTitle.split(",").map(s => s.trim()).filter(Boolean);
    const payload = {
      q_organization_num_employees_ranges: [`${empMin},${empMax}`],
      person_titles: titles,
      page: 1,
      per_page: Math.min(searchLimit, 100),
    };
    if (searchCity) payload.person_locations = [searchCity];
    if (searchKeywords) payload.q_organization_name = searchKeywords;
    if (searchIndustry) payload.q_organization_keyword_tags = [searchIndustry];

    try {
      const res = await fetch("/api/apollo/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error?.message || `HTTP ${res.status}`);
      const people = (data.people || []).filter(p => p.email);
      const db = dbRef.current;
      const contacts = people.map(p => ({
        id: p.id,
        first_name: p.first_name || "",
        last_name: p.last_name || "",
        email: p.email,
        title: p.title || "",
        company: p.organization?.name || "",
        linkedin: p.linkedin_url || "",
        status: "queued",
        added_at: new Date().toISOString(),
      }));
      const { added, skipped } = addProspects(db, contacts);
      persistDB();
      loadProspectsFromDB(db);
      setProspectsAlert({
        type: "success",
        msg: `Found ${people.length} prospects — ${added} new added (${skipped} duplicates skipped).`,
      });
    } catch (e) {
      setProspectsAlert({ type: "danger", msg: `Apollo error: ${e.message}` });
    }
    setSearchLoading(false);
  }

  function removeProspect(id) {
    const db = dbRef.current;
    dbRun(db, "DELETE FROM prospects WHERE id=?", [id]);
    persistDB();
    loadProspectsFromDB(db);
  }

  function markOptOut(id, name, company, email) {
    const db = dbRef.current;
    dbRun(db, "UPDATE prospects SET status='optout' WHERE id=?", [id]);
    dbRun(db, `INSERT INTO send_log (prospect_id,name,company,email,subject,status,error,sent_at) VALUES (?,?,?,?,?,?,?,?)`,
      [id, name, company, email, "", "optout", "", new Date().toISOString()]);
    persistDB();
    loadProspectsFromDB(db);
    loadLogFromDB(db);
  }

  function clearAllProspects() {
    if (!window.confirm("Delete all prospects from the database?")) return;
    dbRun(dbRef.current, "DELETE FROM prospects");
    persistDB();
    loadProspectsFromDB(dbRef.current);
  }

  // ── Email builder ──────────────────────────────────────────────────────────
  function buildEmail(p) {
    const subj = subject
      .replace(/{{agency_name}}/g, p.company)
      .replace(/{{first_name}}/g, p.first_name);
    const bodyText = body
      .replace(/{{agency_name}}/g, p.company)
      .replace(/{{first_name}}/g, p.first_name)
      .replace(/{{sender_name}}/g, envConfig.senderName || "Neural Ads")
      + "\n\n---\n" + optoutText;
    return { subj, bodyText };
  }

  function showPreview() {
    const sample = prospects[0] || { first_name: "Jane", last_name: "Smith", company: "Acme Media", email: "jane@acmemedia.com" };
    const { subj, bodyText } = buildEmail(sample);
    setPreview({ name: `${sample.first_name} ${sample.last_name}`, company: sample.company, email: sample.email, subj, bodyText });
  }

  // ── Send ───────────────────────────────────────────────────────────────────
  async function sendOne(p) {
    const { subj, bodyText } = buildEmail(p);
    const res = await fetch("/api/graph/send-mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: subj,
          body: { contentType: "Text", content: bodyText },
          toRecipients: [{ emailAddress: { address: p.email, name: `${p.first_name} ${p.last_name}`.trim() } }],
        },
        saveToSentItems: true,
      }),
    });
    if (!res.ok && res.status !== 202) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }
    return subj;
  }

  async function startCampaign() {
    if (!envConfig.hasGraph) {
      setCampaignAlert({ type: "danger", msg: "Set MS_GRAPH_TOKEN and MS_SENDER_EMAIL in .env and restart the server." });
      return;
    }
    saveSettings({ subject, body, sendDelay, optoutText });
    const pending = prospects.filter(p => p.status === "queued");
    if (!pending.length) { setCampaignAlert({ type: "danger", msg: "No queued prospects. All done or none loaded." }); return; }
    setSending(true);
    stopRef.current = false;
    setCampaignAlert({ type: "info", msg: `Sending to ${pending.length} prospects…` });
    const db = dbRef.current;
    for (const p of pending) {
      if (stopRef.current) break;
      try {
        const subj = await sendOne(p);
        dbRun(db, "UPDATE prospects SET status='sent' WHERE id=?", [p.id]);
        dbRun(db, `INSERT INTO send_log (prospect_id,name,company,email,subject,status,error,sent_at) VALUES (?,?,?,?,?,?,?,?)`,
          [p.id, `${p.first_name} ${p.last_name}`, p.company, p.email, subj, "sent", "", new Date().toISOString()]);
      } catch (e) {
        dbRun(db, "UPDATE prospects SET status='failed' WHERE id=?", [p.id]);
        dbRun(db, `INSERT INTO send_log (prospect_id,name,company,email,subject,status,error,sent_at) VALUES (?,?,?,?,?,?,?,?)`,
          [p.id, `${p.first_name} ${p.last_name}`, p.company, p.email, "", "failed", e.message, new Date().toISOString()]);
      }
      persistDB();
      loadProspectsFromDB(db);
      loadLogFromDB(db);
      await new Promise(r => setTimeout(r, (sendDelay || 5) * 1000));
    }
    setSending(false);
    const sent = dbAll(db, "SELECT COUNT(*) as c FROM send_log WHERE status='sent'")[0]?.c || 0;
    setCampaignAlert({ type: "success", msg: `Campaign complete — ${sent} total emails sent.` });
  }

  // ── Export CSV ─────────────────────────────────────────────────────────────
  function exportCSV(data, filename, headers) {
    const rows = [headers, ...data.map(r => headers.map(h => `"${(r[h.toLowerCase().replace(/ /g,"_")] || "").toString().replace(/"/g,'""')}"` ))];
    const csv = rows.map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = filename;
    a.click();
  }

  function exportLogCSV() {
    const rows = logRows.map(r => ({
      sent_at: r.sent_at, name: r.name, company: r.company,
      email: r.email, subject: r.subject, status: r.status, error: r.error
    }));
    const headers = ["sent_at","name","company","email","subject","status","error"];
    const csv = [headers, ...rows.map(r => headers.map(h => `"${(r[h]||"").toString().replace(/"/g,'""')}"`))]
      .map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "neural_ads_send_log.csv";
    a.click();
  }

  function exportProspectsCSV() {
    const headers = ["first_name","last_name","email","title","company","status","added_at"];
    const csv = [headers, ...prospects.map(r => headers.map(h => `"${(r[h]||"").toString().replace(/"/g,'""')}"`))]
      .map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "neural_ads_prospects.csv";
    a.click();
  }

  function exportDBFile() {
    const data = dbRef.current.export();
    const blob = new Blob([data], { type: "application/octet-stream" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "neural_ads.sqlite";
    a.click();
  }

  // ── Filtered views ─────────────────────────────────────────────────────────
  const filteredProspects = prospectFilter === "all" ? prospects : prospects.filter(p => p.status === prospectFilter);
  const filteredLog = logFilter === "all" ? logRows : logRows.filter(r => r.status === logFilter);

  const statTotal = prospects.length;
  const statQueued = prospects.filter(p => p.status === "queued").length;
  const statSent = prospects.filter(p => p.status === "sent").length;
  const statOptout = prospects.filter(p => p.status === "optout").length;

  function initials(p) { return ((p.first_name?.[0] || "") + (p.last_name?.[0] || "")).toUpperCase() || "?"; }
  function fmtTime(iso) {
    if (!iso) return "";
    try { return new Date(iso).toLocaleString(); } catch { return iso; }
  }

  const statusBadge = s => {
    const map = { sent: "success", queued: "gray", failed: "danger", optout: "warn" };
    return <span className={`na-badge na-badge-${map[s] || "gray"}`}>{s}</span>;
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{css}</style>
      <div className="na-app">
        <h2 className="sr-only">Neural Ads outreach agent with SQLite database</h2>

        {/* DB status bar */}
        {dbReady && (
          <div className="na-db-bar">
            <span className="na-db-dot" />
            SQLite database active — {statTotal} prospects · {logRows.length} log entries
            <span style={{ flex: 1 }} />
            <button className="na-btn na-btn-sm" onClick={exportDBFile} title="Download .sqlite file">
              ↓ Export .sqlite
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="na-tabs">
          {[["setup","settings","Setup"],["prospects","users","Prospects"],["campaign","send","Campaign"],["log","file-text","Send log"]].map(([id, icon, label]) => (
            <button key={id} className={`na-tab${tab === id ? " active" : ""}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {/* ── SETUP ── */}
        {tab === "setup" && (
          <div>
            {setupAlert && <div className={`na-alert na-alert-${setupAlert.type}`}>{setupAlert.msg}</div>}
            <div className="na-card">
              <div className="na-section-title">API keys (.env)</div>
              <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 12, lineHeight: 1.6 }}>
                Keys are read from <code>.env</code> on the server — not stored in the browser. Copy <code>.env.example</code> to <code>.env</code>, fill in values, then restart <code>npm run dev</code>.
              </p>
              <table className="na-tbl" style={{ maxWidth: 480 }}>
                <tbody>
                  <tr><td>Apollo.io</td><td>{envConfig.hasApollo ? <span className="na-badge na-badge-success">configured</span> : <span className="na-badge na-badge-danger">missing</span>}</td></tr>
                  <tr><td>Microsoft Graph</td><td>{envConfig.hasGraph ? <span className="na-badge na-badge-success">configured</span> : <span className="na-badge na-badge-danger">missing</span>}</td></tr>
                  <tr><td>Sender</td><td style={{ fontSize: 13 }}>{envConfig.senderEmail || "—"} {envConfig.senderName ? `(${envConfig.senderName})` : ""}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="na-card">
              <div className="na-section-title">Opt-out footer</div>
              <div className="na-field"><label className="na-label">Appended to every email automatically</label>
                <textarea className="na-textarea" rows={4} value={optoutText} onChange={e => setOptoutText(e.target.value)} />
              </div>
            </div>
            <button className="na-btn na-btn-primary" onClick={saveSetup}>Save templates</button>
          </div>
        )}

        {/* ── PROSPECTS ── */}
        {tab === "prospects" && (
          <div>
            {prospectsAlert && <div className={`na-alert na-alert-${prospectsAlert.type}`}>{prospectsAlert.msg}</div>}
            <div className="na-card">
              <div className="na-section-title">Import spreadsheet</div>
              <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 12, lineHeight: 1.6 }}>
                Upload Excel (.xlsx, .xls) or CSV with columns for <strong>email</strong> plus optional first name, last name, company, title (or a single name column).
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileImport}
                disabled={importLoading || !dbReady}
                style={{ fontSize: 13 }}
              />
              {importLoading && <span style={{ marginLeft: 8, fontSize: 13 }}><span className="na-spin" /> Importing…</span>}
            </div>
            <div className="na-card">
              <div className="na-section-title">Apollo search filters</div>
              <div className="na-row2">
                <div className="na-field"><label className="na-label">Job titles (comma-separated)</label>
                  <input className="na-input" value={searchTitle} onChange={e => setSearchTitle(e.target.value)} />
                </div>
                <div className="na-field"><label className="na-label">Industry</label>
                  <input className="na-input" value={searchIndustry} onChange={e => setSearchIndustry(e.target.value)} />
                </div>
              </div>
              <div className="na-row3">
                <div className="na-field"><label className="na-label">Company size</label>
                  <select className="na-input" value={searchSize} onChange={e => setSearchSize(e.target.value)}>
                    <option value="11,50">11–50</option>
                    <option value="51,200">51–200 (mid-sized)</option>
                    <option value="201,500">201–500</option>
                  </select>
                </div>
                <div className="na-field"><label className="na-label">City / location</label>
                  <input className="na-input" value={searchCity} onChange={e => setSearchCity(e.target.value)} placeholder="e.g. New York" />
                </div>
                <div className="na-field"><label className="na-label">Max results</label>
                  <input className="na-input" type="number" value={searchLimit} onChange={e => setSearchLimit(+e.target.value)} min={1} max={200} />
                </div>
              </div>
              <div className="na-field"><label className="na-label">Keywords in company name</label>
                <input className="na-input" value={searchKeywords} onChange={e => setSearchKeywords(e.target.value)} placeholder="e.g. media, digital, agency" />
              </div>
              <button className="na-btn na-btn-primary" onClick={searchProspects} disabled={searchLoading}>
                {searchLoading && <span className="na-spin" />} Search Apollo
              </button>
            </div>

            {prospects.length > 0 && (
              <div className="na-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <div className="na-section-title" style={{ marginBottom: 0 }}>{prospects.length} prospects in database</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="na-btn na-btn-sm" onClick={exportProspectsCSV}>↓ CSV</button>
                    <button className="na-btn na-btn-sm na-btn-danger" onClick={clearAllProspects}>Clear all</button>
                  </div>
                </div>
                <div className="na-filter-row">
                  {["all","queued","sent","failed","optout"].map(f => (
                    <button key={f} className={`na-btn na-btn-sm${prospectFilter === f ? " na-btn-primary" : ""}`} onClick={() => setProspectFilter(f)}>
                      {f} {f === "all" ? `(${prospects.length})` : `(${prospects.filter(p => p.status === f).length})`}
                    </button>
                  ))}
                </div>
                <div className="na-scroll">
                  <table className="na-tbl">
                    <thead>
                      <tr>
                        <th>Name</th><th>Title</th><th>Company</th><th>Email</th><th>Status</th><th>Added</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProspects.map(p => (
                        <tr key={p.id}>
                          <td style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{p.first_name} {p.last_name}</td>
                          <td style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{p.title}</td>
                          <td style={{ fontSize: 13 }}>{p.company}</td>
                          <td style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{p.email}</td>
                          <td>{statusBadge(p.status)}</td>
                          <td style={{ fontSize: 12, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>{fmtTime(p.added_at).split(",")[0]}</td>
                          <td>
                            <div style={{ display: "flex", gap: 4 }}>
                              {p.status !== "optout" && (
                                <button className="na-btn na-btn-sm" onClick={() => markOptOut(p.id, `${p.first_name} ${p.last_name}`, p.company, p.email)} title="Mark opt-out" style={{ fontSize: 11, padding: "3px 8px" }}>opt-out</button>
                              )}
                              <button className="na-btn na-btn-sm na-btn-danger" onClick={() => removeProspect(p.id)} style={{ fontSize: 11, padding: "3px 8px" }}>✕</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── CAMPAIGN ── */}
        {tab === "campaign" && (
          <div className="na-split">
            <div className="na-split-main">
              {campaignAlert && <div className={`na-alert na-alert-${campaignAlert.type}`}>{campaignAlert.msg}</div>}
              <div className="na-card">
                <div className="na-section-title">Email template</div>
                <div className="na-field"><label className="na-label">Subject — use {"{{agency_name}}"} and {"{{first_name}}"}</label>
                  <input className="na-input" value={subject} onChange={e => setSubject(e.target.value)} />
                </div>
                <div className="na-field"><label className="na-label">Body</label>
                  <textarea className="na-textarea" rows={14} value={body} onChange={e => setBody(e.target.value)} />
                </div>
                <button className="na-btn na-btn-sm" onClick={showPreview}>Preview sample</button>
              </div>
              {preview && (
                <div className="na-card">
                  <div className="na-section-title">Preview — {preview.company}</div>
                  <div style={{ fontSize: 13, marginBottom: 8 }}>
                    <strong>To:</strong> {preview.email}<br />
                    <strong>Subject:</strong> {preview.subj}
                  </div>
                  <div className="na-preview">{preview.bodyText}</div>
                </div>
              )}
            </div>
            <div className="na-split-side">
              <div className="na-card">
                <div className="na-section-title">Queue</div>
                <div className="na-metric" style={{ marginBottom: 8 }}><div className="na-metric-val">{statTotal}</div><div className="na-metric-lbl">total</div></div>
                <div className="na-metric" style={{ marginBottom: 8 }}><div className="na-metric-val">{statQueued}</div><div className="na-metric-lbl">queued</div></div>
                <div className="na-metric" style={{ marginBottom: 8 }}><div className="na-metric-val">{statSent}</div><div className="na-metric-lbl">sent</div></div>
                <div className="na-metric"><div className="na-metric-val">{statOptout}</div><div className="na-metric-lbl">opt-out</div></div>
                <div className="na-field" style={{ marginTop: "1rem" }}><label className="na-label">Delay between sends (sec)</label>
                  <input className="na-input" type="number" min={2} max={60} value={sendDelay} onChange={e => setSendDelay(+e.target.value)} />
                </div>
                {!sending ? (
                  <button className="na-btn na-btn-primary" onClick={startCampaign} style={{ width: "100%" }}>
                    Start campaign
                  </button>
                ) : (
                  <button className="na-btn na-btn-sm na-btn-danger" onClick={() => { stopRef.current = true; setSending(false); }} style={{ width: "100%" }}>
                    <span className="na-spin" /> Stop
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── LOG ── */}
        {tab === "log" && (
          <div>
            <div className="na-row3" style={{ marginBottom: "1rem" }}>
              <div className="na-metric"><div className="na-metric-val">{logStats.sent}</div><div className="na-metric-lbl">sent</div></div>
              <div className="na-metric"><div className="na-metric-val">{logStats.failed}</div><div className="na-metric-lbl">failed</div></div>
              <div className="na-metric"><div className="na-metric-val">{logStats.optout}</div><div className="na-metric-lbl">opt-out</div></div>
            </div>
            <div className="na-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <div className="na-section-title" style={{ marginBottom: 0 }}>Send history ({logRows.length} entries)</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="na-btn na-btn-sm" onClick={exportLogCSV}>↓ Export CSV</button>
                  <button className="na-btn na-btn-sm" onClick={exportDBFile}>↓ Export .sqlite</button>
                </div>
              </div>
              <div className="na-filter-row">
                {["all","sent","failed","optout"].map(f => (
                  <button key={f} className={`na-btn na-btn-sm${logFilter === f ? " na-btn-primary" : ""}`} onClick={() => setLogFilter(f)}>
                    {f} {f === "all" ? `(${logRows.length})` : `(${logRows.filter(r => r.status === f).length})`}
                  </button>
                ))}
              </div>
              {filteredLog.length === 0 ? (
                <div className="na-empty">No entries yet.</div>
              ) : (
                <div className="na-scroll">
                  <table className="na-tbl">
                    <thead>
                      <tr><th>Time</th><th>Name</th><th>Company</th><th>Email</th><th>Subject</th><th>Status</th><th>Error</th></tr>
                    </thead>
                    <tbody>
                      {filteredLog.map(r => (
                        <tr key={r.id}>
                          <td style={{ fontSize: 12, whiteSpace: "nowrap", color: "var(--color-text-secondary)" }}>{fmtTime(r.sent_at)}</td>
                          <td style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{r.name}</td>
                          <td style={{ fontSize: 13 }}>{r.company}</td>
                          <td style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{r.email}</td>
                          <td style={{ fontSize: 12, color: "var(--color-text-secondary)", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.subject}</td>
                          <td>{statusBadge(r.status)}</td>
                          <td style={{ fontSize: 12, color: "var(--color-text-danger)" }}>{r.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
