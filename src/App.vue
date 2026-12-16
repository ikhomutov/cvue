<template>
  <resume-page v-if="data" v-bind="data" :color="config.color" />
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
    @apply="apply"
  />
</template>

<script>
import ResumePage from '@/components/ResumePage.vue'
import ConfigPanel from '@/components/ConfigPanel.vue'
import { loadResumeFromUrl, parseResume } from '@/resumeLoader.js'

const STORAGE_KEY = 'cvue-config'
const DEFAULT_CONFIG = {
  mode: 'url',
  url: '',
  json: '',
  color: '#008080',
}

function readStoredConfig() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

function readQueryConfig() {
  const params = new URLSearchParams(window.location.search)
  const config = {}
  if (params.get('url')) {
    config.mode = 'url'
    config.url = params.get('url')
  }
  if (/^#[0-9a-f]{6}$/i.test(params.get('color') || '')) {
    config.color = params.get('color')
  }
  return config
}

function writeQuery(config) {
  const params = new URLSearchParams(window.location.search)
  if (config.mode === 'url') {
    params.set('url', config.url)
  } else {
    params.delete('url')
  }
  params.set('color', config.color)
  const query = params.toString()
  window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
}

export default {
  name: 'App',
  components: {
    ResumePage,
    ConfigPanel,
  },
  data() {
    return {
      config: { ...DEFAULT_CONFIG, ...readStoredConfig(), ...readQueryConfig() },
      data: null,
      loading: false,
      error: null,
      panelOpen: false,
    }
  },
  methods: {
    async load(config) {
      return config.mode === 'json'
        ? parseResume(config.json)
        : loadResumeFromUrl(config.url)
    },
    async apply(config) {
      this.loading = true
      this.error = null
      try {
        this.data = await this.load(config)
        this.config = config
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
        } catch (e) {
          console.warn('failed to persist settings', e)
        }
        writeQuery(config)
        this.panelOpen = false
      } catch (e) {
        console.error('failed to load resume', e)
        this.error = e.message
        this.panelOpen = true
      } finally {
        this.loading = false
      }
    },
  },
  mounted() {
    const { mode, url, json } = this.config
    if ((mode === 'url' && url) || (mode === 'json' && json.trim())) {
      this.apply({ ...this.config })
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
