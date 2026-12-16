# CVue

Resume page rendered from [JSON Resume](https://jsonresume.org/schema) data.

## Usage

Open the page and click the settings button (top right) to:

- paste resume JSON, or
- give a link to a JSON file (gist page, raw gist or any URL serving JSON with CORS);
- pick the primary color.

Every applied resume is saved in the browser's `localStorage` and listed in the settings panel:
Apply updates the open resume, **New** starts a new one, **Duplicate** copies the open one.
For link-based resumes only the URL is stored, the data is fetched on every open.
**Export** / **Import** save and merge the whole list as a JSON file (backup or moving to another browser).
The settings button is hidden when printing / saving to PDF.

## TODO

- Resume validation: currently only checks for valid JSON object with `basics`.
  - On import, run `parseResume` on JSON-mode records and drop invalid ones (now only record structure is checked).
  - Consider full JSON Resume schema validation (e.g. `ajv`, ~+30 KB) on Apply/import.

## Development

```sh
bun install
bun run dev
```

## Deploy

Pushing to `master` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).
In the repository settings set **Pages → Source** to **GitHub Actions**.
Optional repository variable: `VITE_GOOGLE_ANALYTICS`.
