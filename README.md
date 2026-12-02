# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
# toolnest

## Daily blog publishing

The blog uses structured JSON articles in `content/blog/`. The React app renders the `/blog`
listing and each `/blog/:slug` article, and the production build updates `public/sitemap.xml`
before prerendering all listed pages.

The GitHub Actions workflow `.github/workflows/daily-blog.yml` runs at 08:00 and 16:00 UTC.
It counts the current UTC day's published articles and generates only the remaining amount up to
two, so the second run is a no-op after a successful first run. Articles are committed and pushed
to `main` only after they pass word-count, source-citation, internal-link, duplicate, and production
build checks.

To enable automation, add an `OPENAI_API_KEY` repository Actions secret. The workflow optionally
reads the non-secret `OPENAI_MODEL` repository variable; if unset, it uses `gpt-4.1-mini`.
The workflow needs repository Actions permission to write contents to `main`. Without the API
secret, the scheduled job exits with a clear error and publishes nothing.

Run `npm run test:blog` for the daily quota and duplicate-detection checks, and `npm run build`
to update the sitemap, build the site, and prerender its pages.
