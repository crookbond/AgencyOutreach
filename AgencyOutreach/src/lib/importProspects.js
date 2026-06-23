import * as XLSX from 'xlsx'

const COLUMN_ALIASES = {
  first_name: ['first_name', 'firstname', 'first name', 'first', 'contact_first_name'],
  last_name: ['last_name', 'lastname', 'last name', 'last', 'contact_last_name'],
  email: ['email', 'e-mail', 'contact_email', 'contact email', 'e_mail'],
  company: ['company', 'agency', 'agency_name', 'organization', 'org', 'employer'],
  title: ['title', 'job title', 'contact_title', 'role', 'position'],
  name: ['name', 'contact_name', 'contact name', 'full name', 'fullname'],
}

function normalizeHeader(h) {
  return String(h || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function buildHeaderMap(headers) {
  const map = {}
  const normalized = headers.map(normalizeHeader)
  for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
    const idx = normalized.findIndex(h => aliases.includes(h))
    if (idx >= 0) map[field] = headers[idx]
  }
  return map
}

function cell(row, key) {
  if (!key) return ''
  const val = row[key]
  return val == null ? '' : String(val).trim()
}

function splitName(full) {
  const parts = full.trim().split(/\s+/)
  if (!parts.length || !parts[0]) return { first_name: '', last_name: '' }
  return { first_name: parts[0], last_name: parts.slice(1).join(' ') }
}

function rowToContact(row, headerMap, index) {
  let first_name = cell(row, headerMap.first_name)
  let last_name = cell(row, headerMap.last_name)
  const fullName = cell(row, headerMap.name)
  if (!first_name && fullName) {
    const split = splitName(fullName)
    first_name = split.first_name
    last_name = split.last_name
  }
  const email = cell(row, headerMap.email)
  if (!email) return null
  return {
    id: `file_${Date.now()}_${index}`,
    first_name,
    last_name,
    email,
    title: cell(row, headerMap.title),
    company: cell(row, headerMap.company),
    linkedin: '',
    status: 'queued',
    added_at: new Date().toISOString(),
  }
}

export function parseSpreadsheetFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
        if (!rows.length) {
          resolve({ contacts: [], errors: ['Spreadsheet is empty.'] })
          return
        }
        const headers = Object.keys(rows[0])
        const headerMap = buildHeaderMap(headers)
        if (!headerMap.email) {
          resolve({
            contacts: [],
            errors: [`No email column found. Expected one of: ${COLUMN_ALIASES.email.join(', ')}`],
          })
          return
        }
        const contacts = []
        const errors = []
        rows.forEach((row, i) => {
          const contact = rowToContact(row, headerMap, i)
          if (contact) contacts.push(contact)
          else if (Object.values(row).some(v => String(v).trim())) {
            errors.push(`Row ${i + 2}: missing email — skipped`)
          }
        })
        resolve({ contacts, errors })
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

export function parseCsvText(text) {
  const workbook = XLSX.read(text, { type: 'string' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
  const headers = rows.length ? Object.keys(rows[0]) : []
  const headerMap = buildHeaderMap(headers)
  if (!headerMap.email) {
    return { contacts: [], errors: [`No email column found.`] }
  }
  const contacts = []
  const errors = []
  rows.forEach((row, i) => {
    const contact = rowToContact(row, headerMap, i)
    if (contact) contacts.push(contact)
    else if (Object.values(row).some(v => String(v).trim())) {
      errors.push(`Row ${i + 2}: missing email — skipped`)
    }
  })
  return { contacts, errors }
}
