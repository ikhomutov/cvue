<template>
  <div ref="host" class="json-editor" />
</template>

<script>
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, placeholder } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { foldGutter, foldKeymap, bracketMatching, indentOnInput, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search'
import { linter, lintGutter } from '@codemirror/lint'
import { json, jsonParseLinter } from '@codemirror/lang-json'

export default {
  name: 'JsonEditor',
  props: {
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: '' },
  },
  emits: ['update:modelValue'],
  watch: {
    modelValue(value) {
      if (value !== this.view.state.doc.toString()) {
        this.view.dispatch({
          changes: { from: 0, to: this.view.state.doc.length, insert: value },
        })
      }
    },
  },
  mounted() {
    this.view = new EditorView({
      parent: this.$refs.host,
      state: EditorState.create({
        doc: this.modelValue,
        extensions: [
          lineNumbers(),
          foldGutter(),
          lintGutter(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          highlightSelectionMatches(),
          drawSelection(),
          history(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          EditorView.lineWrapping,
          json(),
          linter(jsonParseLinter()),
          placeholder(this.placeholder),
          keymap.of([
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            ...foldKeymap,
            ...searchKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              this.$emit('update:modelValue', update.state.doc.toString())
            }
          }),
        ],
      }),
    })
  },
  beforeUnmount() {
    this.view.destroy()
  },
}
</script>

<style scoped>
/* Preferred height; shrinks when the parent runs out of space. */
.json-editor {
  display: flex;
  height: 60vh;
  min-height: 0;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  overflow: hidden;
  font-size: 0.8rem;
}
.json-editor :deep(.cm-editor) {
  flex: 1;
  min-width: 0;
}
.json-editor :deep(.cm-editor.cm-focused) {
  outline: none;
}
.json-editor :deep(.cm-scroller) {
  font-family: ui-monospace, Menlo, Consolas, monospace;
}
</style>
