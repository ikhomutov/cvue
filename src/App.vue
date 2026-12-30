<template>
  <component :is="templateComponent" v-if="data" :resume="data" :color="config.color" />
  <div v-else-if="loading" class="app-status">Loading…</div>
  <div v-else class="app-status">
    Open settings to load a resume in
    <a href="https://jsonresume.org/schema" target="_blank" rel="noopener">JSON Resume</a> format.
  </div>
  <config-panel
    v-model:open="panelOpen"
    :can-close="!!data"
    :loading="loading"
    :error="error"
    :config="config"
    :resumes="store.items"
    :current-id="store.currentId"
    @apply="apply"
    @select="select"
    @create="create"
    @duplicate="duplicate"
    @remove="remove"
    @export="exportResumes"
    @import="importResumes"
  />
</template>

<script>
import ConfigPanel from '@/components/ConfigPanel.vue'
import { DEFAULT_TEMPLATE, getTemplate } from '@/templates/index.js'
import { loadResumeFromUrl, parseResume } from '@/resumeLoader.js'
import {
  DEFAULT_COLOR,
  exportItems,
  importItems,
  loadStore,
  makeRecord,
  newId,
  resumeName,
  saveStore,
} from '@/resumeStore.js'

// Shared constant so the panel form isn't reset whenever the store changes while no resume is selected.
const NEW_CONFIG = Object.freeze({
  mode: 'url',
  url: '',
  json: '',
  color: DEFAULT_COLOR,
  template: DEFAULT_TEMPLATE,
})

export default {
  name: 'App',
  components: {
    ConfigPanel,
  },
  data() {
    return {
      store: loadStore(),
      data: null,
      loading: false,
      error: null,
      panelOpen: false,
      loadToken: 0,
    }
  },
  computed: {
    current() {
      return this.store.items.find(item => item.id === this.store.currentId) || null
    },
    config() {
      return this.current || NEW_CONFIG
    },
    templateComponent() {
      return getTemplate(this.config.template).component
    },
  },
  methods: {
    persist() {
      try {
        saveStore(this.store)
      } catch (e) {
        console.error('failed to persist resumes', e)
        this.error = `Failed to save resumes: ${e.message}`
        this.panelOpen = true
      }
    },
    upsert(record) {
      const exists = this.store.items.some(item => item.id === record.id)
      this.store.items = exists
        ? this.store.items.map(item => (item.id === record.id ? record : item))
        : [...this.store.items, record]
    },
    cancelLoad() {
      this.loadToken++
      this.loading = false
    },
    // Loads resume data for a config; returns null on failure or when superseded by a newer load.
    async load(config) {
      const token = ++this.loadToken
      this.loading = true
      this.error = null
      try {
        const data = config.mode === 'json'
          ? parseResume(config.json)
          : await loadResumeFromUrl(config.url)
        if (token !== this.loadToken) {
          return null
        }
        this.data = data
        return data
      } catch (e) {
        if (token !== this.loadToken) {
          return null
        }
        console.error('failed to load resume', e)
        this.error = e.message
        this.panelOpen = true
        return null
      } finally {
        if (token === this.loadToken) {
          this.loading = false
        }
      }
    },
    async apply(form) {
      const id = this.store.currentId || newId()
      const data = await this.load(form)
      if (!data) {
        return
      }
      this.upsert(makeRecord({ ...form, id, name: resumeName(data), updatedAt: Date.now() }))
      this.store.currentId = id
      this.persist()
      this.panelOpen = false
    },
    async open(record) {
      this.data = null
      const data = await this.load(record)
      if (!data) {
        return
      }
      const name = resumeName(data)
      if (name !== record.name) {
        this.upsert({ ...record, name })
        this.persist()
      }
      this.panelOpen = false
    },
    select(id) {
      const record = this.store.items.find(item => item.id === id)
      if (!record) {
        return
      }
      this.store.currentId = id
      this.persist()
      this.open(record)
    },
    create() {
      this.cancelLoad()
      this.store.currentId = null
      this.data = null
      this.error = null
      this.persist()
    },
    duplicate() {
      if (!this.current) {
        return
      }
      const copy = makeRecord({
        ...this.current,
        id: newId(),
        name: `${this.current.name} (copy)`,
        updatedAt: Date.now(),
      })
      this.store.items = [...this.store.items, copy]
      this.store.currentId = copy.id
      this.persist()
    },
    remove(id) {
      const record = this.store.items.find(item => item.id === id)
      if (!record || !window.confirm(`Delete "${record.name}"?`)) {
        return
      }
      this.store.items = this.store.items.filter(item => item.id !== id)
      if (this.store.currentId === id) {
        this.cancelLoad()
        this.store.currentId = null
        this.data = null
        this.panelOpen = true
      }
      this.persist()
    },
    exportResumes() {
      const blob = new Blob([exportItems(this.store.items)], { type: 'application/json' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'cvue-resumes.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 0)
    },
    importResumes(text) {
      this.error = null
      try {
        const { items, importedIds } = importItems(this.store.items, text)
        this.store.items = items
        this.persist()
        if (this.current && importedIds.includes(this.current.id)) {
          this.open(this.current)
        }
      } catch (e) {
        console.error('failed to import resumes', e)
        this.error = `Import failed: ${e.message}`
      }
    },
  },
  mounted() {
    if (this.current) {
      this.open(this.current)
    } else {
      this.panelOpen = true
    }
  },
}
</script>

<style>
body {
  margin: 0;
  background-color: #f5f5f5;
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
ul {
  list-style: none;
}
.app-status {
  text-align: center;
  margin-top: 120px;
  color: #616161;
}
@media print {
  body {
    background-color: #fff;
  }
  .app-status {
    display: none;
  }
}
</style>
