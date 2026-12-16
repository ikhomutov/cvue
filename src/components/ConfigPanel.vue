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

    <div v-if="open" class="config-backdrop" @click.self="close">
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

          <label v-else class="config-field">
            <span>JSON Resume</span>
            <textarea
              v-model="json"
              rows="14"
              spellcheck="false"
              placeholder='{ "basics": { "name": "…" }, "work": [ … ] }'
              required
            />
          </label>

          <label class="config-field">
            <span>Primary color</span>
            <div class="config-color">
              <input v-model="color" type="color">
              <input v-model="color" type="text" pattern="#[0-9a-fA-F]{6}">
            </div>
          </label>

          <p v-if="error" class="config-error">{{ error }}</p>

          <div class="config-actions">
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
import { iconSettings } from '@/icons.js'

export default {
  name: 'ConfigPanel',
  props: {
    open: { type: Boolean, default: false },
    canClose: { type: Boolean, default: true },
    loading: { type: Boolean, default: false },
    error: { type: String, default: null },
    config: { type: Object, required: true },
  },
  emits: ['update:open', 'apply'],
  data() {
    return {
      mode: this.config.mode,
      url: this.config.url,
      json: this.config.json,
      color: this.config.color,
      iconSettings,
    }
  },
  watch: {
    open(value) {
      if (value) {
        Object.assign(this, {
          mode: this.config.mode,
          url: this.config.url,
          json: this.config.json,
          color: this.config.color,
        })
      }
    },
  },
  methods: {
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
  max-width: 560px;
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
.config-field input[type="text"],
.config-field textarea {
  font: inherit;
  padding: 8px;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  box-sizing: border-box;
  width: 100%;
}
.config-field textarea {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 0.8rem;
  resize: vertical;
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
