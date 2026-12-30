import { getTemplate } from '@/templates/index.js'

const STORAGE_KEY = 'cvue-resumes'
const LEGACY_KEY = 'cvue-config'
const COLOR_RE = /^#[0-9a-f]{6}$/i

export const DEFAULT_COLOR = '#008080'

export function newId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function resumeName(data) {
  const { name, label } = data?.basics || {}
  return [name, label].filter(Boolean).join(' — ') || 'Untitled'
}

// Builds a stored record, keeping only the source field relevant for its mode.
export function makeRecord({ id, name, mode, url, json, color, template, updatedAt }) {
  return {
    id: id || newId(),
    name: name || 'Untitled',
    mode,
    ...(mode === 'url' ? { url: url || '' } : { json: json || '' }),
    color: COLOR_RE.test(color || '') ? color : DEFAULT_COLOR,
    template: getTemplate(template).id,
    updatedAt: Number.isFinite(updatedAt) ? updatedAt : Date.now(),
  }
}

function isValidRecord(item) {
  return !!item
    && typeof item === 'object'
    && typeof item.id === 'string'
    && item.id !== ''
    && (
      (item.mode === 'url' && typeof item.url === 'string')
      || (item.mode === 'json' && typeof item.json === 'string')
    )
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function migrateLegacy() {
  const legacy = readJson(LEGACY_KEY)
  const store = { currentId: null, items: [] }
  if (legacy && ((legacy.mode === 'url' && legacy.url) || (legacy.mode === 'json' && legacy.json?.trim()))) {
    const record = makeRecord({ ...legacy, id: null, name: null, updatedAt: null })
    store.items.push(record)
    store.currentId = record.id
  }
  return store
}

export function loadStore() {
  const stored = readJson(STORAGE_KEY)
  if (stored && Array.isArray(stored.items)) {
    const items = stored.items.filter(isValidRecord).map(makeRecord)
    const currentId = items.some(item => item.id === stored.currentId) ? stored.currentId : null
    return { currentId, items }
  }
  const store = migrateLegacy()
  try {
    saveStore(store)
    localStorage.removeItem(LEGACY_KEY)
  } catch (e) {
    console.warn('failed to migrate settings', e)
  }
  return store
}

export function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

export function exportItems(items) {
  return JSON.stringify({ version: 1, items }, null, 2)
}

// Merges records from an exported file: same id overwrites, new ids are appended.
export function importItems(items, text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch (e) {
    throw new Error(`Invalid JSON: ${e.message}`)
  }
  const incoming = (Array.isArray(parsed) ? parsed : parsed?.items)
  if (!Array.isArray(incoming)) {
    throw new Error('File must contain an "items" array of saved resumes')
  }
  const records = incoming.filter(isValidRecord).map(makeRecord)
  if (!records.length) {
    throw new Error('File contains no valid resumes')
  }
  const byId = new Map(records.map(record => [record.id, record]))
  const merged = items.map(item => byId.get(item.id) || item)
  const existing = new Set(items.map(item => item.id))
  for (const record of byId.values()) {
    if (!existing.has(record.id)) {
      merged.push(record)
    }
  }
  return { items: merged, importedIds: [...byId.keys()] }
}
