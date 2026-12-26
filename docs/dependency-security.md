# ToolNest dependency security

The security workflow runs on pull requests, pushes to main, Mondays at 05:23 UTC and manual dispatch. It uses read-only repository access and no publishing secrets. After merging, check that the repository dependency graph is enabled for pull request review.

- **Review dependency changes** compares the pull request with its base using GitHub Dependency Review. High and critical findings fail the check across runtime, development and unknown scopes.
- **Audit locked dependencies** runs npm audit independently against the root lockfile, including development dependencies. High and critical findings fail even when already present on main. An audit service failure also fails the job.
- **Check installation, blog and OCR** reviews lockfile install hook metadata, installs from the lockfile with scripts disabled, runs blog unit tests, prerenders the site and compares the three deployed OCR assets with the installed files.

## Verify locally

From the repository root with Node 22 and npm, run the following in Bash. Run the build and tests only on code you trust. They execute project code even with install hooks disabled.

```bash
node scripts/check-install-scripts.mjs
npm ci --ignore-scripts --no-audit --no-fund
npm --ignore-scripts run test:blog
npm --ignore-scripts run build
cmp node_modules/tesseract.js/dist/worker.min.js dist/assets/worker.min-*.js
cmp node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js dist/assets/tesseract-core-lstm.wasm-*.js
cmp node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz dist/ocr/eng.traineddata.gz
gzip -t dist/ocr/eng.traineddata.gz
npm audit --ignore-scripts --include=dev --audit-level=high
```

With actionlint installed, run `actionlint .github/workflows/*.yml`. To test recognition, run `npm --ignore-scripts run preview` and open `/tools/image-to-text` on the local preview URL. Click **Try Sample Text Image** and check for “Image to Text Converter” in the result.

## Review a failure

- Inspect new or changed `hasInstallScript` entries, including nested copies. Check the package source, exact version, tarball integrity and hook contents before updating the inventory in `scripts/check-install-scripts.mjs`. Remove stale entries when retiring a hook. The inventory grants no execution rights. Both workflows enforce `npm ci --ignore-scripts` independently of lockfile metadata and the existing `allowScripts` setting.
- The initial inventory covers core-js 3.50.0, macOS-only fsevents 2.3.3 and tesseract.js 7.0.0. Tesseract's postinstall runs a funding helper. The browser worker, LSTM core and English data ship in the packages and need no rebuild.
- For an audit failure, use `npm explain <package>` to trace the dependency, review the advisory and test compatible updates on a branch. Avoid forced fixes. At setup, `npm explain image-size` traced the flagged 1.2.1 release to pptxgenjs 4.0.1. Review [GHSA-5p2g-fcmc-qvqq](https://github.com/advisories/GHSA-5p2g-fcmc-qvqq) and [GHSA-w3rx-r6r6-pgpr](https://github.com/advisories/GHSA-w3rx-r6r6-pgpr).
- When updating an action, verify the full commit SHA against the upstream release and update all uses together.

## Publishing

The daily workflow remains separate and runs on main at 08:00 and 16:00 UTC. Only its generation step receives OPENAI_API_KEY and OPENAI_MODEL. Checkout leaves no Git credentials behind. The publishing job needs contents write permission and supplies GH_TOKEN to the final step for the GitHub CLI credential helper. Security checks never generate, commit or push articles.

To verify after merge, run the security workflow from Actions and inspect the next pull request for the review check. Check the next scheduled Daily ToolNest Blog run for a successful build and either a push of blog and sitemap changes or a clean no-change result.
