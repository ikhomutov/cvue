<template>
  <page-sheet class="template-basalt" :color="color">
    <header class="basic">
      <div class="basic-info">
        <h1 class="name">{{ resume.basics.name }}</h1>
        <h2 class="title">{{ resume.basics.label }}</h2>
      </div>
      <div v-if="resume.basics.image" class="basic-photo">
        <img width="168" height="168" alt="profile photo" :src="resume.basics.image">
      </div>
      <div v-if="contacts.length" class="basic-contacts">
        <a v-for="contact in contacts" :key="contact.type" class="contact" :href="contact.link">
          <svg-icon :path="contact.icon" />
          <span>{{ contact.value }}</span>
        </a>
      </div>
    </header>

    <resume-sections :sections="sections">
      <template #entry-header="{ entry, section }">
        <template v-if="section.major">
          <div class="entry-header">
            <h4 class="entry-title">{{ entry.title }}</h4>
            <div class="dates">{{ formatEntryDates(entry, 'short') }}</div>
          </div>
          <div class="org">{{ entry.org }}<span v-if="entry.place">, {{ entry.place }}</span></div>
        </template>
        <template v-else>
          <h4 class="entry-title">
            {{ entry.title }}
            <a v-if="entry.url" class="link" :href="entry.url"><svg-icon :path="iconExternalLink" /></a>
          </h4>
          <div v-if="formatEntryDates(entry, 'short')" class="dates">{{ formatEntryDates(entry, 'short') }}</div>
          <div v-if="entry.org" class="org">{{ entry.org }}</div>
        </template>
      </template>
    </resume-sections>
  </page-sheet>
</template>

<script>
import PageSheet from '../shared/PageSheet.vue'
import ResumeSections from '../shared/ResumeSections.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import { iconExternalLink } from '@/icons.js'
import { arrangeSections, getContacts } from '@/resumeModel.js'
import { formatEntryDates } from '@/utils.js'

const LAYOUT = [
  ['summary', 'Summary'],
  ['skills', 'Skills'],
  ['work', 'Experience'],
  ['volunteer', 'Volunteer'],
  ['education', 'Education'],
  ['awards', 'Awards'],
  ['certificates', 'Certificates'],
  ['projects', 'Projects'],
  ['languages', 'Languages'],
  ['interests', 'Interests'],
]

export default {
  name: 'BasaltTemplate',
  components: { PageSheet, ResumeSections, SvgIcon },
  props: {
    resume: { type: Object, required: true },
    color: { type: String, required: true },
  },
  data() {
    return { iconExternalLink }
  },
  computed: {
    contacts() {
      return getContacts(this.resume.basics)
    },
    sections() {
      return arrangeSections(this.resume, LAYOUT)
    },
  },
  methods: { formatEntryDates },
}
</script>

<style>
.template-basalt {
  padding-top: 16px;

  .basic {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    column-gap: 24px;
    padding: 0 32px 16px;
  }
  .basic-info {
    flex: 1;
  }
  .name {
    font-size: 34px;
    color: var(--primary-color);
    margin-top: 16px;
    margin-bottom: 8px;
  }
  .title {
    font-size: 28px;
    line-height: 1.2;
    margin-top: 8px;
    margin-bottom: 16px;
    color: var(--secondary-color);
  }
  .basic-photo {
    width: 168px;
    height: 168px;
    display: flex;
    border-radius: 50%;
    overflow: hidden;
  }
  .basic-contacts {
    width: 33%;
  }
  .contact {
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    gap: 4px;
    padding: 8px 0;
    color: inherit;
    text-decoration: none;
  }

  .section {
    padding-bottom: 16px;
  }
  .section-title {
    color: var(--primary-color);
    text-align: center;
    font-size: 18px;
    line-height: 1.2;
    padding: 3px 32px;
    margin: 0 0 12px;
    text-transform: uppercase;
    border-bottom: 1px solid black;
    border-top: 1px solid black;
  }
  .section-content {
    padding: 0 32px;
  }

  .entry {
    margin-bottom: 24px;
  }
  .entry-title {
    font-weight: 700;
    margin: 0;
  }
  .dates {
    color: var(--primary-color);
  }
  .description {
    color: var(--secondary-color);
  }
  .entry-major {
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      column-gap: 16px;
      margin-bottom: 4px;
    }
    .entry-title {
      font-size: 21px;
    }
    .dates {
      white-space: nowrap;
      margin-left: auto;
    }
    .org {
      margin-bottom: 4px;
    }
    .description {
      margin-bottom: 8px;
    }
    .description > * {
      margin-top: 4px;
      margin-bottom: 4px;
    }
    .description h5 {
      font-size: 16px;
      margin-top: 6px;
    }
    .description ul {
      list-style: circle;
      padding-left: 25px;
    }
  }
  .entry-minor {
    .entry-title {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 18px;
      margin-bottom: 8px;
    }
    .link {
      font-size: 1rem;
    }
    .dates,
    .description {
      margin-bottom: 4px;
    }
  }
  .section-certificates .org {
    color: var(--secondary-color);
    margin-bottom: 4px;
  }

  .list-title {
    font-style: italic;
    margin-bottom: 4px;
  }
  .list-item {
    align-items: flex-start;
    margin-bottom: 4px;
  }
  .list-bullet {
    box-sizing: border-box;
    width: 8px;
    border: 1px solid var(--primary-color);
    /* center the 2px dash on the first text line */
    margin-top: calc(0.5lh - 1px);
    margin-right: 8px;
  }
  .keywords {
    display: inline-flex;
    gap: 8px;
    padding: 4px 0;
  }
  .keyword {
    height: 24px;
    border: 1px solid rgba(0, 0, 0, 0.23);
    padding: 0 8px;
    border-radius: 16px;
    display: inline-flex;
    align-items: center;
    font-size: 0.8rem;
  }

  .group {
    margin-bottom: 8px;
  }
  .group-name {
    color: var(--primary-color);
    min-width: 120px;
  }
  .group-keywords {
    margin-left: 8px;
  }
  .group-keywords > :not(:last-child)::after {
    content: '•';
    color: var(--primary-color);
    margin: 0 8px;
  }

  .language {
    flex: 0 1 25%;
    max-width: 25%;
    padding: 8px;
  }
  .language-fluency {
    color: var(--primary-color);
    font-style: italic;
  }
  .tag {
    padding: 8px 16px;
    margin: 0 8px 8px 0;
    border-radius: 8px;
    border: 1.5px solid var(--primary-color);
  }

  @media print {
    .link {
      display: none;
    }
  }
}
</style>
