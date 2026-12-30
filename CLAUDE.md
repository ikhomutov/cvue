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

**Data flow:** `ConfigPanel.vue` (overlay with a fixed settings button, hidden in `@media print`) lets the user paste JSON or give a URL, and pick the primary color. It closes only via Apply or the Close/× buttons (not by clicking the backdrop). The JSON is edited in `JsonEditor.vue` (CodeMirror 6: highlighting, folding, parse-error linting), lazy-loaded via `defineAsyncComponent` to keep it out of the main bundle. Saved resumes live in `localStorage` (`cvue-resumes`: `{currentId, items: [{id, name, mode, url|json, color, updatedAt}]}`), handled by `src/resumeStore.js` (also migrates the legacy `cvue-config` key, export/import with merge by `id`). `App.vue` tracks the current resume: Apply upserts it (name derived from `basics.name`/`basics.label`), New/Duplicate/Delete/Export/Import are driven from the panel's saved list. URL-mode records store only the URL. No query params are used. Loading/parsing lives in `src/resumeLoader.js`; gist page URLs (`gist.github.com/<user>/<id>`) are resolved via the GitHub gists API. Parsed sections are passed as props to `ResumePage.vue`, which conditionally renders section components.

**Data format:** [JSON Resume](https://jsonresume.org/) standard. Key sections: `basics`, `work`, `volunteer`, `education`, `awards`, `certificates`, `skills`, `projects`, `languages`, `interests`. Date fields use ISO 8601 format (`2024-11-01`) and are formatted for display via `src/utils.js` (`formatDate`, `formatDateRange`).

**Component hierarchy:**
- `App.vue` → `ResumePage.vue` → 11 section components (`BasicSection`, `SummarySection` (from `basics.summary`), `SkillsSection`, `ExperienceSection`, `VolunteerSection`, `EducationSection`, `AwardsSection`, `CertificatesSection`, `ProjectsSection`, `LanguagesSection`, `InterestsSection`)
- Sections use reusable item components: `PrimaryItem` (with markdown via `marked`), `SecondaryItem`, `ContactItem`
- UI primitives: `SvgIcon` (renders inline SVG body via `v-html`), `ListItem`, `SectionItem` (section wrapper with title)

**Icons:** Inline SVG bodies from Tabler Icons (sourced via Iconify API), stored in `src/icons.js`. No icon library dependency — just raw SVG strings. `SvgIcon.vue` renders them with `v-html` inside an `<svg>` tag. To add a new icon: fetch SVG body from https://icon-sets.iconify.design/tabler/, add export to `src/icons.js`.

**No router or state management** — the app is a single view with no navigation.

**Styling:** Scoped CSS in `.vue` files with CSS custom properties (`--primary-color`, `--secondary-color`) for theming. Layout is fixed 890px width, optimized for print with media queries.
