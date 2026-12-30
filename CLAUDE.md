# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CVue is a Vue 3 single-page resume/CV generator that renders a professional resume from [JSON Resume](https://jsonresume.org/) data provided at runtime via an overlay settings panel. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `master`.

## Commands

- **Dev server:** `bun run dev`
- **Production build:** `bun run build`
- **Preview build:** `bun run preview`
- **Lint:** `bun run lint`

No test framework is configured.

## Environment Variables

Set in `.env` files (Vite convention, prefixed with `VITE_`):
- `VITE_GOOGLE_ANALYTICS` — GA tracking ID

## Architecture

**Build:** Vite 6 with `@vitejs/plugin-vue`. `@` alias configured in `vite.config.js`. `base: './'` so the build works under the GitHub Pages sub-path.

**Data flow:** `ConfigPanel.vue` (overlay with a fixed settings button, hidden in `@media print`) lets the user paste JSON or give a URL, and pick the template and primary color. It closes only via Apply or the Close/× buttons (not by clicking the backdrop). The JSON is edited in `JsonEditor.vue` (CodeMirror 6: highlighting, folding, parse-error linting), lazy-loaded via `defineAsyncComponent` to keep it out of the main bundle. The "Insert example" button fills the editor with `src/sampleResume.json` (imported as raw text; covers every supported section). Saved resumes live in `localStorage` (`cvue-resumes`: `{currentId, items: [{id, name, mode, url|json, color, template, updatedAt}]}`), handled by `src/resumeStore.js` (also migrates the legacy `cvue-config` key, export/import with merge by `id`). `App.vue` tracks the current resume: Apply upserts it (name derived from `basics.name`/`basics.label`), New/Duplicate/Delete/Export/Import are driven from the panel's saved list. URL-mode records store only the URL. No query params are used. Loading/parsing lives in `src/resumeLoader.js`; gist page URLs (`gist.github.com/<user>/<id>`) are resolved via the GitHub gists API. The parsed resume and the color are passed as props to the selected template component.

**Data format:** [JSON Resume](https://jsonresume.org/) standard. Key sections: `basics`, `work`, `volunteer`, `education`, `awards`, `certificates`, `skills`, `projects`, `languages`, `interests`. Date fields use ISO 8601 format (`2024-11-01`) and are formatted for display via `src/utils.js` (`formatDate`, `formatDateRange`, `formatEntryDates`; styles `short`, `long`, `year`).

**Templates** (three layers):
1. `src/resumeModel.js` — data only. `getContacts(basics)` returns contacts with links and icons; `arrangeSections(resume, layout)` returns non-empty sections in the template's order, with work/volunteer/education/projects/awards/certificates mapped to one entry shape. Sections missing from `layout` are appended, so templates never lose sections.
2. `src/templates/shared/` — `PageSheet.vue` (890px sheet, color variables) and `ResumeSections.vue` (renders sections by type; the entry heading comes from the template via the `entry-header` slot; descriptions of `major` sections are markdown via `marked`).
3. `src/templates/<id>/` — a template: page header, section order/titles (`LAYOUT`), `entry-header` slot, CSS.

Template names are minerals or gemstones (`basalt`, `quartz`, `amber`, `jade`), picked at random with no relation to the design; name new templates the same way (e.g. `onyx`, `opal`).

To add a template: create `src/templates/<id>/<Name>Template.vue` (props `resume`, `color`) and register it in `src/templates/index.js`. The settings select and storage validation use that registry; unknown or missing ids fall back to `basalt`. For a sidebar layout, render `ResumeSections` twice with different section lists.

**Icons:** Inline SVG bodies from Tabler Icons (sourced via Iconify API), stored in `src/icons.js`. No icon library dependency — just raw SVG strings. `SvgIcon.vue` renders them with `v-html` inside an `<svg>` tag. To add a new icon: fetch SVG body from https://icon-sets.iconify.design/tabler/, add export to `src/icons.js`.

**No router or state management** — the app is a single view with no navigation.

**Styling:** Template CSS is not `scoped` (it styles markup of the shared components) but is nested under the template's root class (`.template-<id> { … }`); shared components contain only structural rules. Other components use scoped CSS. Theming uses CSS custom properties (`--primary-color`, `--secondary-color`) for theming. Layout is fixed 890px width, optimized for print with media queries.
