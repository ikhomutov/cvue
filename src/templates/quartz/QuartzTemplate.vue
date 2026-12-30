<template>
  <page-sheet class="template-quartz" :color="color">
    <header class="header">
      <div>
        <h1 class="name">{{ resume.basics.name }}</h1>
        <div class="label">{{ resume.basics.label }}</div>
      </div>
      <div class="contacts">
        <div v-for="(row, index) in contactRows" :key="index" class="contacts-row">
          <a v-for="contact in row" :key="contact.type" :href="contact.link"><svg-icon v-if="contact.social" :path="contact.icon" />{{ contact.value }}</a>
        </div>
      </div>
    </header>

    <resume-sections :sections="sections">
      <template #entry-header="{ entry, section }">
        <div class="entry-header">
          <div>
            <component :is="entry.url ? 'a' : 'div'" class="entry-title" :href="entry.url">
              {{ headerLines(entry, section)[0] }}
            </component>
            <div class="entry-subtitle">{{ headerLines(entry, section)[1] }}</div>
          </div>
          <div class="dates">{{ formatEntryDates(entry, 'long') }}</div>
        </div>
      </template>
    </resume-sections>
  </page-sheet>
</template>

<script>
import PageSheet from '../shared/PageSheet.vue'
import ResumeSections from '../shared/ResumeSections.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import { arrangeSections, getContacts } from '@/resumeModel.js'
import { formatEntryDates } from '@/utils.js'

const LAYOUT = [
  ['summary', null],
  ['work', 'Professional Experience'],
  ['volunteer', 'Volunteer Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['awards', 'Awards'],
  ['certificates', 'Certificates'],
  ['skills', 'Areas of Expertise'],
  ['languages', 'Languages'],
  ['interests', 'Interests'],
]
const ORG_FIRST = ['work', 'volunteer']
const CONTACT_ROWS = [['email', 'phone'], ['address']]

export default {
  name: 'QuartzTemplate',
  components: { PageSheet, ResumeSections, SvgIcon },
  props: {
    resume: { type: Object, required: true },
    color: { type: String, required: true },
  },
  computed: {
    contactRows() {
      const contacts = getContacts(this.resume.basics)
      const listed = CONTACT_ROWS.flat()
      return [
        ...CONTACT_ROWS.map(types => contacts.filter(({ type }) => types.includes(type))),
        contacts.filter(({ type }) => !listed.includes(type)),
      ].filter(row => row.length)
    },
    sections() {
      return arrangeSections(this.resume, LAYOUT)
    },
  },
  methods: {
    formatEntryDates,
    headerLines(entry, section) {
      const org = [entry.org, entry.place].filter(Boolean).join(', ')
      const lines = ORG_FIRST.includes(section.id) ? [org, entry.title] : [entry.title, org]
      return lines.filter(Boolean)
    },
  },
}
</script>

<style>
.template-quartz {
  box-sizing: border-box;
  padding: 72px 52px 52px;
  font-family: Roboto, Helvetica, Arial, sans-serif;
  font-size: 15px;
  line-height: 1.25;
  color: #212121;

  a {
    color: inherit;
    text-decoration: none;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    column-gap: 24px;
    margin-bottom: 36px;
    color: var(--primary-color);
  }
  .name {
    margin: 0 0 12px;
    font-size: 35px;
    font-weight: 400;
    line-height: 1.2;
  }
  .label {
    font-size: 18px;
  }
  .contacts {
    text-align: right;
  }
  .contacts svg {
    width: 1.1em;
    height: 1.1em;
    margin-right: 3px;
    vertical-align: -0.2em;
  }
  .contacts-row a + a::before {
    content: ' • ';
    white-space: pre;
  }

  .section {
    margin-bottom: 44px;
  }
  .section-title {
    margin: 0 0 20px;
    font-size: 27px;
    font-weight: 400;
    color: var(--primary-color);
    break-after: avoid;
  }

  .entry {
    margin-bottom: 24px;
  }
  .section-education .entry,
  .entry-minor {
    margin-bottom: 12px;
  }
  .entry-header {
    display: flex;
    justify-content: space-between;
    column-gap: 24px;
  }
  .entry-title,
  .dates,
  .section-work .entry-subtitle,
  .section-volunteer .entry-subtitle {
    color: var(--primary-color);
  }
  .dates {
    white-space: nowrap;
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
    margin-top: 12px;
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

  .group {
    margin-bottom: 6px;
  }
  .group-name {
    min-width: 140px;
    margin-right: 12px;
    color: var(--primary-color);
  }
  .group-keywords {
    column-gap: 18px;
  }
  .languages,
  .tags {
    gap: 6px 32px;
  }
  .language-fluency {
    color: var(--primary-color);
  }
}
</style>
