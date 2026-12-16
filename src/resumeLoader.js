const GIST_PAGE_RE = /^https?:\/\/gist\.github\.com\/(?:[^/]+\/)?([0-9a-f]+)\/?(?:[?#].*)?$/i

export function parseResume(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new Error(`Invalid JSON: ${e.message}`)
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Resume must be a JSON object')
  }
  if (!data.basics || typeof data.basics !== 'object') {
    throw new Error('Resume must contain a "basics" section (JSON Resume format)')
  }
  const { $schema, meta, ...resume } = data
  return resume
}

async function fetchText(url) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Request to ${url} failed: ${response.status} ${response.statusText}`)
  }
  return response.text()
}

async function fetchGist(id) {
  const gist = JSON.parse(await fetchText(`https://api.github.com/gists/${id}`))
  const files = Object.values(gist.files || {})
  const file = files.find(f => f.filename.toLowerCase().endsWith('.json')) || files[0]
  if (!file) {
    throw new Error('Gist has no files')
  }
  return file.truncated ? fetchText(file.raw_url) : file.content
}

export async function loadResumeFromUrl(url) {
  const trimmed = url.trim()
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error('URL must start with http:// or https://')
  }
  const gistMatch = trimmed.match(GIST_PAGE_RE)
  const text = gistMatch ? await fetchGist(gistMatch[1]) : await fetchText(trimmed)
  return parseResume(text)
}
