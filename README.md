# CVue

Resume page rendered from [JSON Resume](https://jsonresume.org/schema) data.

## Usage

Open the page and click the settings button (top right) to:

- paste resume JSON, or
- give a link to a JSON file (gist page, raw gist or any URL serving JSON with CORS);
- pick the primary color.

Settings are kept in `localStorage`. When loaded from a link, the page URL gets `?url=…&color=…`, so it can be shared.
The settings button is hidden when printing / saving to PDF.

## Development

```sh
bun install
bun run dev
```

## Deploy

Pushing to `master` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).
In the repository settings set **Pages → Source** to **GitHub Actions**.
Optional repository variable: `VITE_GOOGLE_ANALYTICS`.
