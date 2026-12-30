<template>
  <page-sheet class="template-amber" :color="color">
    <header class="header">
      <h1 class="name">{{ resume.basics.name }}</h1>
      <div v-if="resume.basics.label" class="label">{{ resume.basics.label }}</div>
      <div class="contacts">
        <a v-for="contact in contacts" :key="contact.type" :class="contact.type" :href="contact.link"><svg-icon v-if="contact.social" :path="contact.icon" />{{ contact.value }}</a>
      </div>
    </header>

    <resume-sections :sections="sections">
      <template #entry-header="{ entry, section }">
        <component :is="entry.url ? 'a' : 'div'" class="entry-title" :href="entry.url">
          {{ headerLines(entry, section)[0] }}
        </component>
        <div>{{ headerLines(entry, section)[1] }}</div>
        <div>{{ formatEntryDates(entry, 'year') }}</div>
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
  ['summary', 'Profile'],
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

export default {
  name: 'AmberTemplate',
  components: { PageSheet, ResumeSections, SvgIcon },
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
  },
  methods: {
    formatEntryDates,
    headerLines(entry, section) {
      const lines = section.id === 'education'
        ? [entry.org, entry.title]
        : [[entry.title, entry.org, entry.place].filter(Boolean).join(', ')]
      return lines.filter(Boolean)
    },
  },
}
</script>

<style>
.template-amber {
  box-sizing: border-box;
  padding: 52px;
  font-family: Verdana, 'DejaVu Sans', Geneva, sans-serif;
  font-size: 12px;
  line-height: 1.25;
  color: #000;

  a {
    color: inherit;
    text-decoration: none;
  }

  .header {
    margin-bottom: 16px;
    font-size: 13px;
  }
  .name {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 22px;
    color: var(--primary-color);
  }
  .contacts svg {
    width: 1.1em;
    height: 1.1em;
    margin-right: 3px;
    vertical-align: -0.2em;
  }
  .contacts a + a::before {
    content: ' | ';
    display: inline-block;
    white-space: pre;
    color: #000;
  }
  .contacts .email {
    color: #1155cc;
    text-decoration: underline;
  }

  .section {
    margin-bottom: 16px;
  }
  .section-title {
    margin: 0 0 8px;
    padding-bottom: 2px;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 16px;
    font-weight: 400;
    color: var(--primary-color);
    border-bottom: 2px solid var(--primary-color);
    break-after: avoid;
  }

  .entry {
    margin-bottom: 12px;
  }
  .entry-title {
    display: block;
    font-size: 13px;
    font-weight: 700;
  }

  .description {
    margin-top: 4px;
  }
  .description > * {
    margin: 4px 0;
  }
  .description ul {
    list-style: disc;
    padding-left: 32px;
  }
  .list {
    margin-top: 6px;
  }
  .section-work .list-title,
  .section-volunteer .list-title {
    display: none;
  }
  .list-item {
    padding-left: 20px;
  }
  .list-bullet {
    width: 12px;
  }
  .list-bullet::before {
    content: '•';
  }
  .keywords {
    margin-top: 6px;
    padding-left: 20px;
  }
  .keyword:not(:last-child)::after {
    content: ' | ';
    white-space: pre;
  }

  .group {
    margin-bottom: 4px;
  }
  .group-name {
    min-width: 120px;
    margin-right: 12px;
    font-weight: 700;
  }
  .group-keywords {
    column-gap: 16px;
  }
  .languages,
  .tags {
    gap: 4px 32px;
  }
}
</style>
