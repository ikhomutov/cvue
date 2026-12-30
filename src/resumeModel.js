// Turns JSON Resume data into a template-independent model. Knows nothing about appearance.
import {
  iconEmail,
  iconGithub,
  iconLinkedin,
  iconMapMarker,
  iconPhone,
  iconSkype,
  iconTelegram,
  iconTwitter,
  iconWeb,
} from '@/icons.js'

const CONTACT_TYPES = {
  email: { icon: iconEmail, link: value => `mailto:${value}` },
  phone: { icon: iconPhone, link: value => `tel:${value}` },
  website: { icon: iconWeb, link: value => `https://${value}` },
  address: { icon: iconMapMarker, link: value => `https://maps.google.com/?q=${value}` },
  github: { social: true, icon: iconGithub, link: value => `https://github.com/${value}` },
  linkedin: { social: true, icon: iconLinkedin, link: value => `https://linkedin.com/in/${value}` },
  twitter: { social: true, icon: iconTwitter, link: value => `https://twitter.com/${value}` },
  skype: { social: true, icon: iconSkype, link: value => `skype:${value}?chat` },
  telegram: { social: true, icon: iconTelegram, link: value => `https://t.me/${value}` },
}

// Contacts as [{ type, value, link, icon, social }]; profiles of unknown networks are skipped.
// `social` values are bare usernames, unclear without the network icon.
export function getContacts(basics) {
  const { email, phone, url, location, profiles } = basics
  const values = {
    email,
    phone,
    website: url?.replace(/^https?:\/\//, ''),
    address: [location?.city, location?.region, location?.countryCode].filter(Boolean).join(', '),
  }
  for (const profile of profiles || []) {
    values[profile.network?.toLowerCase()] = profile.username || profile.url
  }
  return Object.entries(values)
    .filter(([type, value]) => value && Object.hasOwn(CONTACT_TYPES, type))
    .map(([type, value]) => ({
      type,
      value,
      icon: CONTACT_TYPES[type].icon,
      social: !!CONTACT_TYPES[type].social,
      link: CONTACT_TYPES[type].link(value),
    }))
}

// Section types define how ResumeSections renders the content:
//   text      — a paragraph
//   entries   — dated items, all mapped to the same shape:
//               { title, org, place, startDate, endDate | date, url, description, listTitle, list, keywords }
//               `major` entries have a markdown description
//   groups    — { name, keywords }
//   languages — { language, fluency }
//   tags      — { name }
const SECTIONS = [
  { id: 'summary', title: 'Summary', type: 'text', source: resume => resume.basics.summary },
  {
    id: 'work',
    title: 'Experience',
    type: 'entries',
    major: true,
    toEntry: item => ({
      title: item.position,
      org: item.name,
      place: item.location,
      startDate: item.startDate,
      endDate: item.endDate,
      url: item.url,
      description: item.summary,
      listTitle: 'Highlights',
      list: item.highlights,
      keywords: item.keywords,
    }),
  },
  {
    id: 'volunteer',
    title: 'Volunteer',
    type: 'entries',
    major: true,
    toEntry: item => ({
      title: item.position,
      org: item.organization,
      startDate: item.startDate,
      endDate: item.endDate,
      url: item.url,
      description: item.summary,
      listTitle: 'Highlights',
      list: item.highlights,
    }),
  },
  {
    id: 'education',
    title: 'Education',
    type: 'entries',
    major: true,
    toEntry: item => ({
      title: [item.studyType, item.area].filter(Boolean).join(' in '),
      org: item.institution,
      startDate: item.startDate,
      endDate: item.endDate,
      url: item.url,
      description: item.score,
      listTitle: 'Courses',
      list: item.courses,
    }),
  },
  {
    id: 'projects',
    title: 'Projects',
    type: 'entries',
    toEntry: item => ({
      title: item.name,
      startDate: item.startDate,
      endDate: item.endDate,
      url: item.url,
      description: item.description,
      list: item.highlights,
    }),
  },
  {
    id: 'awards',
    title: 'Awards',
    type: 'entries',
    toEntry: item => ({
      title: item.title,
      org: item.awarder,
      date: item.date || null,
      description: item.summary,
    }),
  },
  {
    id: 'certificates',
    title: 'Certificates',
    type: 'entries',
    toEntry: item => ({
      title: item.name,
      org: item.issuer,
      date: item.date || null,
      url: item.url,
    }),
  },
  { id: 'skills', title: 'Skills', type: 'groups' },
  { id: 'languages', title: 'Languages', type: 'languages' },
  { id: 'interests', title: 'Interests', type: 'tags' },
]

function buildSection({ source, toEntry, ...section }, resume) {
  const content = source ? source(resume) : resume[section.id]
  if (section.type === 'text') {
    return content ? { ...section, text: content } : null
  }
  if (!Array.isArray(content) || !content.length) {
    return null
  }
  return { ...section, items: toEntry ? content.map(toEntry) : content }
}

// Returns non-empty sections in the order of `layout`: [[id, title], …], where a null title hides
// the heading. Sections missing from the layout go last, so a template never loses data.
export function arrangeSections(resume, layout) {
  const byId = new Map()
  for (const definition of SECTIONS) {
    const section = buildSection(definition, resume)
    if (section) {
      byId.set(section.id, section)
    }
  }
  const arranged = []
  for (const [id, title] of layout) {
    if (byId.has(id)) {
      arranged.push({ ...byId.get(id), title })
      byId.delete(id)
    }
  }
  return [...arranged, ...byId.values()]
}
