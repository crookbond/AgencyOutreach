import { loadSqlJs } from './sql.js'

export const OUTREACH_DB_KEY = 'neural_ads_db'

export function initOutreachDB(SQL) {
  const db = new SQL.Database()
  db.run(`CREATE TABLE IF NOT EXISTS prospects (
    id TEXT PRIMARY KEY,
    first_name TEXT, last_name TEXT,
    email TEXT, title TEXT, company TEXT,
    linkedin TEXT, status TEXT DEFAULT 'queued',
    added_at TEXT
  )`)
  db.run(`CREATE TABLE IF NOT EXISTS send_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prospect_id TEXT, name TEXT, company TEXT,
    email TEXT, subject TEXT, status TEXT,
    error TEXT, sent_at TEXT
  )`)
  return db
}

export function dbAll(db, sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

export function dbRun(db, sql, params = []) {
  db.run(sql, params)
}

export function persistOutreachDB(db) {
  const data = db.export()
  const b64 = btoa(String.fromCharCode(...data))
  localStorage.setItem(OUTREACH_DB_KEY, b64)
  window.dispatchEvent(new CustomEvent('outreach-db-updated'))
}

export async function openOutreachDB() {
  const SQL = await loadSqlJs()
  const saved = localStorage.getItem(OUTREACH_DB_KEY)
  if (saved) {
    try {
      const buf = Uint8Array.from(atob(saved), c => c.charCodeAt(0))
      return new SQL.Database(buf)
    } catch {
      return initOutreachDB(SQL)
    }
  }
  return initOutreachDB(SQL)
}

/** @returns {{ added: number, skipped: number }} */
export function addProspects(db, contacts) {
  let added = 0
  let skipped = 0
  for (const c of contacts) {
    const email = (c.email || '').trim().toLowerCase()
    if (!email) continue
    const existing = dbAll(db, 'SELECT id FROM prospects WHERE lower(email)=?', [email])
    if (existing.length) {
      skipped++
      continue
    }
    const id = c.id || `import_${Date.now()}_${added}`
    dbRun(db, `INSERT INTO prospects VALUES (?,?,?,?,?,?,?,?,?)`, [
      id,
      c.first_name || '',
      c.last_name || '',
      email,
      c.title || '',
      c.company || '',
      c.linkedin || '',
      c.status || 'queued',
      c.added_at || new Date().toISOString(),
    ])
    added++
  }
  return { added, skipped }
}

export async function pushContactsToOutreach(contacts) {
  const db = await openOutreachDB()
  const result = addProspects(db, contacts)
  persistOutreachDB(db)
  return result
}
