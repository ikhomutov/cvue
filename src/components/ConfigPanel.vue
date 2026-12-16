<template>
  <div class="config no-print">
    <button
      v-if="!open"
      type="button"
      class="config-toggle"
      title="Settings"
      @click="$emit('update:open', true)"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" v-html="iconSettings" />
    </button>

    <div v-if="open" class="config-backdrop">
      <div class="config-panel" role="dialog" aria-label="Resume settings">
        <header class="config-header">
          <h2>Resume settings</h2>
          <button
            v-if="canClose"
            type="button"
            class="config-close"
            title="Close"
            @click="close"
          >&times;</button>
        </header>

        <section class="config-saved">
          <div class="config-saved-header">
            <span>Saved resumes</span>
            <div class="config-saved-actions">
              <button type="button" @click="$emit('create')">New</button>
              <button type="button" :disabled="!currentId" @click="$emit('duplicate')">Duplicate</button>
              <button type="button" :disabled="!resumes.length" @click="$emit('export')">Export</button>
              <button type="button" @click="$refs.importFile.click()">Import</button>
              <input
                ref="importFile"
                type="file"
                accept="application/json,.json"
                hidden
                @change="importFile"
              >
            </div>
          </div>
          <ul v-if="resumes.length" class="config-saved-list">
            <li
              v-for="resume in resumes"
              :key="resume.id"
              :class="{ active: resume.id === currentId }"
            >
              <button type="button" class="config-saved-open" @click="$emit('select', resume.id)">
                {{ resume.name }}
              </button>
              <button
                type="button"
                class="config-saved-remove"
                title="Delete"
                @click="$emit('remove', resume.id)"
              >&times;</button>
            </li>
          </ul>
          <p v-else class="config-saved-empty">No saved resumes yet. Apply one to save it.</p>
        </section>

        <p class="config-editing">
          {{ currentId ? `Editing: ${config.name}` : 'New resume — saved on Apply' }}
        </p>

        <div class="config-tabs">
          <button
            type="button"
            :class="{ active: mode === 'url' }"
            @click="mode = 'url'"
          >Link</button>
          <button
            type="button"
            :class="{ active: mode === 'json' }"
            @click="mode = 'json'"
          >Paste JSON</button>
        </div>

        <form @submit.prevent="apply">
          <label v-if="mode === 'url'" class="config-field">
            <span>URL of a JSON file or GitHub gist</span>
            <input
              v-model="url"
              type="url"
              placeholder="https://gist.github.com/user/0123abcd…"
              required
            >
            <small>
              Any URL returning <a href="https://jsonresume.org/schema" target="_blank" rel="noopener">JSON Resume</a>
              with CORS enabled. Gist page links are resolved automatically.
            </small>
          </label>

          <div v-else class="config-field">
            <span>JSON Resume</span>
            <JsonEditor
              v-model="json"
              placeholder='{ "basics": { "name": "…" }, "work": [ … ] }'
            />
          </div>

          <label class="config-field">
            <span>Primary color</span>
            <div class="config-color">
              <input v-model="color" type="color">
              <input v-model="color" type="text" pattern="#[0-9a-fA-F]{6}">
            </div>
          </label>

          <p v-if="error" class="config-error">{{ error }}</p>

          <div class="config-actions">
            <button
              v-if="canClose"
              type="button"
              class="config-secondary"
              @click="close"
            >Close</button>
            <button type="submit" class="config-primary" :disabled="loading">
              {{ loading ? 'Loading…' : 'Apply' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { defineAsyncComponent } from 'vue'
import { iconSettings } from '@/icons.js'

const JsonEditor = defineAsyncComponent(() => import('@/components/JsonEditor.vue'))

export default {
  name: 'ConfigPanel',
  components: { JsonEditor },
  props: {
    open: { type: Boolean, default: false },
    canClose: { type: Boolean, default: true },
    loading: { type: Boolean, default: false },
    error: { type: String, default: null },
    config: { type: Object, required: true },
    resumes: { type: Array, default: () => [] },
    currentId: { type: String, default: null },
  },
  emits: ['update:open', 'apply', 'select', 'create', 'duplicate', 'remove', 'export', 'import'],
  data() {
    return {
      ...this.formFromConfig(),
      iconSettings,
    }
  },
  watch: {
    open(value) {
      if (value) {
        this.resetForm()
      }
    },
    config() {
      this.resetForm()
    },
  },
  methods: {
    formFromConfig() {
      return {
        mode: this.config.mode,
        url: this.config.url || '',
        json: this.config.json || '',
        color: this.config.color,
      }
    },
    resetForm() {
      Object.assign(this, this.formFromConfig())
    },
    async importFile(event) {
      const [file] = event.target.files
      event.target.value = ''
      if (file) {
        this.$emit('import', await file.text())
      }
    },
    close() {
      if (this.canClose) {
        this.$emit('update:open', false)
      }
    },
    apply() {
      this.$emit('apply', {
        mode: this.mode,
        url: this.url.trim(),
        json: this.json,
        color: this.color,
      })
    },
  },
}
</script>

<style scoped>
.config-toggle {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 10;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: #fff;
  color: #424242;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}
.config-toggle:hover {
  color: #000;
}
.config-backdrop {
  position: fixed;
  inset: 0;
  z-index: 20;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  padding: 48px 16px;
}
.config-panel {
  width: 100%;
  max-width: 1000px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  padding: 20px 24px 24px;
  box-sizing: border-box;
}
.config-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.config-header h2 {
  margin: 0;
  font-size: 1.25rem;
}
.config-close {
  border: none;
  background: none;
  font-size: 1.75rem;
  line-height: 1;
  cursor: pointer;
  color: #616161;
}
.config-saved {
  margin-top: 16px;
  font-size: 0.9rem;
}
.config-saved-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.config-saved-header > span {
  font-weight: 600;
}
.config-saved-actions {
  display: flex;
  gap: 4px;
}
.config-saved-actions button {
  font: inherit;
  font-size: 0.8rem;
  padding: 4px 10px;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
.config-saved-actions button:disabled {
  opacity: 0.5;
  cursor: default;
}
.config-saved-list {
  margin: 8px 0 0;
  padding: 0;
  max-height: 180px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}
.config-saved-list li {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #eeeeee;
}
.config-saved-list li:last-child {
  border-bottom: none;
}
.config-saved-list li.active {
  background: #f5f5f5;
}
.config-saved-list li.active .config-saved-open {
  font-weight: 600;
}
.config-saved-open {
  flex: 1;
  min-width: 0;
  text-align: left;
  font: inherit;
  padding: 8px 10px;
  border: none;
  background: none;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.config-saved-remove {
  border: none;
  background: none;
  font-size: 1.25rem;
  line-height: 1;
  padding: 4px 10px;
  cursor: pointer;
  color: #9e9e9e;
}
.config-saved-remove:hover {
  color: #c62828;
}
.config-saved-empty {
  margin: 8px 0 0;
  color: #757575;
}
.config-editing {
  margin: 16px 0 0;
  font-size: 0.85rem;
  color: #616161;
}
.config-tabs {
  display: flex;
  gap: 4px;
  margin: 16px 0;
  border-bottom: 1px solid #e0e0e0;
}
.config-tabs button {
  border: none;
  background: none;
  padding: 8px 12px;
  cursor: pointer;
  font: inherit;
  color: #616161;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}
.config-tabs button.active {
  color: #000;
  border-bottom-color: #000;
}
.config-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
  font-size: 0.9rem;
}
.config-field > span {
  font-weight: 600;
}
.config-field small {
  color: #757575;
}
.config-field input[type="url"],
.config-field input[type="text"] {
  font: inherit;
  padding: 8px;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  box-sizing: border-box;
  width: 100%;
}
.config-color {
  display: flex;
  gap: 8px;
  align-items: center;
}
.config-color input[type="color"] {
  width: 44px;
  height: 36px;
  padding: 0;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  background: none;
  cursor: pointer;
}
.config-color input[type="text"] {
  width: 120px;
}
.config-error {
  color: #c62828;
  font-size: 0.9rem;
  margin: 0 0 16px;
  white-space: pre-wrap;
}
.config-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.config-secondary {
  font: inherit;
  padding: 8px 20px;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
.config-primary {
  font: inherit;
  padding: 8px 20px;
  border: none;
  border-radius: 4px;
  background: #212121;
  color: #fff;
  cursor: pointer;
}
.config-primary:disabled {
  opacity: 0.6;
  cursor: default;
}
@media print {
  .config {
    display: none !important;
  }
}
</style>
