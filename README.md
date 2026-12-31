# ToolNest — free online PDF, image, text and developer tools

[**Open ToolNest**](https://www.onlinetoolnest.tech/)

ToolNest is a collection of browser-based utilities for students, developers and people working with documents and data. Use the website to complete everyday tasks without installing a desktop application.

## Try a tool

| Task | Tool |
| --- | --- |
| Count words in pasted text, TXT or DOCX | [Word Counter](https://www.onlinetoolnest.tech/tools/word-counter) |
| Reduce JPG, PNG or WebP files to JPEG | [Image Compressor](https://www.onlinetoolnest.tech/tools/image-compressor) |
| Extract English text from an image | [Image to Text (OCR)](https://www.onlinetoolnest.tech/tools/image-to-text) |
| Convert tabular CSV data to JSON | [CSV to JSON](https://www.onlinetoolnest.tech/tools/csv-to-json) |
| Check a shapefile ZIP for missing companion files, name mismatches and nested folders | [Shapefile ZIP Package Checker](https://www.onlinetoolnest.tech/tools/shapefile-zip-checker) |
| Find duplicate questions in supported Moodle XML question banks | [Moodle Duplicate Question Checker](https://www.onlinetoolnest.tech/tools/moodle-duplicate-question-checker) |

Find step-by-step [workflows](https://www.onlinetoolnest.tech/workflows) and [guides](https://www.onlinetoolnest.tech/blog). The individual tool pages explain their supported formats and limitations. Many file operations run in the browser; see the [privacy policy](https://www.onlinetoolnest.tech/privacy) for the website's data and third-party service practices.

## Development

React, TypeScript, Vite and Tailwind CSS. The production build prerenders site routes for crawlable HTML. Use Node.js 22, matching the current blog workflow.

From a reviewed, trusted checkout:

```bash
npm ci --ignore-scripts
npm test
npm run test:blog
npm run lint
npm run build
```

Use `npm run dev` for the local development server. The production build updates `public/sitemap.xml` and prerenders the listed pages.

## Blog publishing

The blog uses structured JSON articles in `content/blog/`. The app renders the blog listing and each article. The existing scheduled workflow `.github/workflows/daily-blog.yml` runs at 08:00 and 16:00 UTC and targets up to two articles per UTC day; generation depends on the configured repository Actions secret `OPENAI_API_KEY` and an optional variable `OPENAI_MODEL`. Without the API secret it cannot publish generated articles. The December 30, 2026 scheduled run failed during generation because the key was unavailable; build and publishing were skipped. The workflow is configured, but reliable automatic publication is not established. Review generated content and links before release. Never put credentials in source or share them in issues.

## Feedback

For a reproducible issue, describe the tool, browser, steps and expected result. Use a small fictional example rather than attaching personal documents or data.

**Production website:** https://www.onlinetoolnest.tech/
