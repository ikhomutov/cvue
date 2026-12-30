<template>
  <page-sheet class="template-jade" :color="color">
    <header class="header">
      <h1 class="name">{{ resume.basics.name }}</h1>
      <div v-if="resume.basics.label" class="label">{{ resume.basics.label }}</div>
    </header>

    <div class="columns">
      <main class="main">
        <resume-sections :sections="mainSections">
          <template #entry-header="{ entry, section }">
            <component :is="entry.url ? 'a' : 'div'" class="entry-title" :href="entry.url">
              {{ headerLines(entry, section)[0] }}
            </component>
            <div class="entry-subtitle">{{ headerLines(entry, section)[1] }}</div>
            <div class="dates">{{ formatEntryDates(entry, 'long') }}</div>
          </template>
        </resume-sections>
      </main>

      <aside class="sidebar">
        <div v-if="contacts.length" class="contacts">
          <div v-for="contact in contacts" :key="contact.type" class="contact">
            <div class="contact-label">{{ contactLabel(contact.type) }}</div>
            <a :class="contact.type" :href="contact.link">{{ contact.value }}</a>
          </div>
        </div>
        <resume-sections :sections="sidebarSections" />
      </aside>
    </div>
  </page-sheet>
</template>

<script>
import PageSheet from '../shared/PageSheet.vue'
import ResumeSections from '../shared/ResumeSections.vue'
import { arrangeSections, getContacts } from '@/resumeModel.js'
import { formatEntryDates } from '@/utils.js'

const LAYOUT = [
  ['summary', 'Profile'],
  ['work', 'Employment History'],
  ['volunteer', 'Volunteer Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['awards', 'Awards'],
  ['certificates', 'Certificates'],
  ['skills', 'Skills'],
  ['languages', 'Languages'],
  ['interests', 'Interests'],
]
const SIDEBAR = ['skills', 'languages', 'interests']
const POSITION_AT_ORG = ['work', 'volunteer']
// Other contact types are just capitalized.
const CONTACT_LABELS = { github: 'GitHub', linkedin: 'LinkedIn' }

export default {
  name: 'JadeTemplate',
  components: { PageSheet, ResumeSections },
  props: {
    resume: { type: Object, required: true },
    color: { type: String, required: true },
  },
  computed: {
    // The address leads, the rest keeps its order.
    contacts() {
      const contacts = getContacts(this.resume.basics)
      return [
        ...contacts.filter(({ type }) => type === 'address'),
        ...contacts.filter(({ type }) => type !== 'address'),
      ]
    },
    sections() {
      return arrangeSections(this.resume, LAYOUT)
    },
    mainSections() {
      return this.sections.filter(({ id }) => !SIDEBAR.includes(id))
    },
    sidebarSections() {
      return this.sections.filter(({ id }) => SIDEBAR.includes(id))
    },
  },
  methods: {
    formatEntryDates,
    contactLabel(type) {
      return CONTACT_LABELS[type] || type[0].toUpperCase() + type.slice(1)
    },
    headerLines(entry, section) {
      if (POSITION_AT_ORG.includes(section.id)) {
        const position = [entry.title, entry.org].filter(Boolean).join(' at ')
        return [[position, entry.place].filter(Boolean).join(', ')]
      }
      const lines = section.id === 'education' ? [entry.org, entry.title] : [entry.title, entry.org]
      return lines.filter(Boolean)
    },
  },
}
</script>

<style>
.template-jade {
  --accent-color: #2a4b7c;

  box-sizing: border-box;
  padding: 40px 36px;
  font-family: 'IBM Plex Sans', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  font-size: 15px;
  line-height: 1.3;
  color: #343434;

  a {
    color: inherit;
    text-decoration: none;
  }

  .header {
    margin-bottom: 40px;
  }
  .name {
    margin: 0 0 4px;
    font-size: 40px;
    font-weight: 400;
    line-height: 1.2;
    color: var(--primary-color);
  }
  .label {
    font-size: 21px;
  }

  .columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 220px;
    column-gap: 36px;
  }

  .section-title {
    margin: 0 0 8px;
    font-size: 24px;
    font-weight: 400;
    color: var(--primary-color);
    break-after: avoid;
  }

  .main .section {
    margin-bottom: 52px;
  }
  .summary {
    font-size: 19px;
    line-height: 1.5;
  }

  .entry {
    margin-bottom: 28px;
  }
  .entry-minor {
    margin-bottom: 20px;
  }
  .entry-title {
    display: block;
    margin-bottom: 6px;
    font-size: 21px;
  }
  .entry-minor .entry-title {
    margin-bottom: 4px;
    font-size: 18px;
  }

  .description {
    margin-top: 8px;
  }
  .description > * {
    margin: 4px 0;
  }
  .description ul {
    list-style: disc;
    padding-left: 32px;
  }
  .list {
    margin-top: 8px;
  }
  .section-work .list-title,
  .section-volunteer .list-title {
    display: none;
  }
  .list-item {
    padding-left: 18px;
  }
  .list-bullet {
    width: 14px;
  }
  .list-bullet::before {
    content: '•';
  }
  .keywords {
    margin-top: 8px;
    padding-left: 18px;
  }
  .keyword:not(:last-child)::after {
    content: ' • ';
    white-space: pre;
    color: var(--primary-color);
  }

  .sidebar {
    padding-top: 16px;
    font-size: 13.5px;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .contacts {
    margin-bottom: 52px;
  }
  .contact {
    margin-bottom: 14px;
  }
  .contact-label,
  .sidebar .section-title {
    margin: 0 0 6px;
    font-size: 15px;
    color: var(--accent-color);
  }
  .contacts .email {
    color: var(--accent-color);
    text-decoration: underline;
  }
  .sidebar .section {
    margin-bottom: 28px;
  }
  .group {
    display: block;
    margin-bottom: 10px;
  }
  .group-name {
    margin-bottom: 4px;
    font-weight: 600;
  }
  /* Groups without keywords form a plain list. */
  .group:not(:has(.group-keywords > *)) {
    margin-bottom: 4px;

    .group-name {
      font-weight: 400;
    }
  }
  .group-keywords,
  .languages,
  .tags {
    flex-direction: column;
    gap: 4px;
  }
  .language {
    display: flex;
    justify-content: space-between;
    column-gap: 12px;
  }
  .language-fluency {
    color: var(--secondary-color);
    text-align: right;
  }
}
</style>
