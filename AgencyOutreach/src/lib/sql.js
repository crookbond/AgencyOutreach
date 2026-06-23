import initSqlJs from 'sql.js'
import sqlWasm from 'sql.js/dist/sql-wasm.wasm?url'

let sqlPromise = null

export function loadSqlJs() {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({ locateFile: () => sqlWasm })
  }
  return sqlPromise
}
