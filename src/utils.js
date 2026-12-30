const monthName = (date, month) => date.toLocaleString('en-US', { month })

const DATE_STYLES = {
  // Jan, 2013 - Present
  short: { format: date => `${monthName(date, 'short')}, ${date.getFullYear()}`, separator: ' - ' },
  // January 2013 — Present
  long: { format: date => `${monthName(date, 'long')} ${date.getFullYear()}`, separator: ' — ' },
  // 2013 to Present
  year: { format: date => `${date.getFullYear()}`, separator: ' to ' },
}

export function formatDate(isoDate, style = 'short') {
  if (!isoDate) return null
  const [year, month] = isoDate.split('-').map(Number)
  return DATE_STYLES[style].format(new Date(year, (month || 1) - 1))
}

export function formatDateRange(startDate, endDate, style = 'short') {
  const start = formatDate(startDate, style)
  const end = endDate ? formatDate(endDate, style) : 'Present'
  if (!start || (style === 'year' && start === end)) return end
  return `${start}${DATE_STYLES[style].separator}${end}`
}

// Entries with a `date` key (awards, certificates) have a single date, the rest have a range.
export function formatEntryDates(entry, style) {
  return 'date' in entry
    ? formatDate(entry.date, style)
    : formatDateRange(entry.startDate, entry.endDate, style)
}
