<template>
  <section
    v-for="section in sections"
    :key="section.id"
    class="section"
    :class="`section-${section.id}`"
  >
    <h3 v-if="section.title" class="section-title">{{ section.title }}</h3>
    <div class="section-content">
      <p v-if="section.type === 'text'" class="summary">{{ section.text }}</p>

      <template v-else-if="section.type === 'entries'">
        <div
          v-for="(entry, index) in section.items"
          :key="index"
          class="entry"
          :class="section.major ? 'entry-major' : 'entry-minor'"
        >
          <slot name="entry-header" :entry="entry" :section="section"></slot>
          <template v-if="entry.description">
            <div v-if="section.major" class="description" v-html="markdown(entry.description)"></div>
            <div v-else class="description">{{ entry.description }}</div>
          </template>
          <div v-if="entry.list?.length" class="list">
            <div v-if="entry.listTitle" class="list-title">{{ entry.listTitle }}</div>
            <div v-for="(text, i) in entry.list" :key="i" class="list-item">
              <span class="list-bullet"></span>
              <span>{{ text }}</span>
            </div>
          </div>
          <div v-if="entry.keywords?.length" class="keywords">
            <div v-for="(keyword, i) in entry.keywords" :key="i" class="keyword">
              <span>{{ keyword }}</span>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'groups'">
        <div v-for="(group, index) in section.items" :key="index" class="group">
          <div class="group-name">{{ group.name }}</div>
          <div class="group-keywords">
            <div v-for="(keyword, i) in group.keywords" :key="i">{{ keyword }}</div>
          </div>
        </div>
      </template>

      <div v-else-if="section.type === 'languages'" class="languages">
        <div v-for="(item, index) in section.items" :key="index" class="language">
          <div>{{ item.language }}</div>
          <div class="language-fluency">{{ item.fluency }}</div>
        </div>
      </div>

      <div v-else-if="section.type === 'tags'" class="tags">
        <div v-for="(item, index) in section.items" :key="index" class="tag">{{ item.name }}</div>
      </div>
    </div>
  </section>
</template>

<script>
import { marked } from 'marked'

export default {
  name: 'ResumeSections',
  props: {
    // Result of arrangeSections()
    sections: { type: Array, required: true },
  },
  methods: {
    markdown(text) {
      return marked.parse(text)
    },
  },
}
</script>

<!--
  Structure only. Colors, fonts and spacing belong to templates, which override
  these single-class rules under their own root class (.template-<id> …).
-->
<style>
.summary {
  margin: 0;
}
.list-item {
  display: flex;
}
.list-bullet {
  flex-shrink: 0;
}
.keywords,
.group-keywords,
.languages,
.tags {
  display: flex;
  flex-wrap: wrap;
}
.group {
  display: flex;
}
.group-name {
  flex-shrink: 0;
  text-transform: capitalize;
}
@media print {
  .entry {
    break-inside: avoid;
  }
}
</style>
