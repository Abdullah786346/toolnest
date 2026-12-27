# ToolNest direct GA4 setup and release verification

Direct stream: **G-9P5DBRBD7H** (property 571752071, stream 16637004357).
This replaces the old direct G-F7TQPVRMR1 snippet; no historical data is removed or migrated. GTM-NL4HP7BM remains installed, but is not modified/published by this change. A prior Tag Assistant observation indicated another destination G-CE9V2RJ0DM; do not assume its ownership/configuration or duplicate same-stream collection.

## Consent and rollout
The existing AdSense Privacy & messaging CMP remains installed. Before third-party tags, the page queues denied global Google consent defaults. This may change how existing Google GTM/AdSense tags operate until CMP updates them; it does not guarantee an arbitrary GTM tag respects consent. The new direct tag uses a named data layer and only initializes after the CMP returns the documented analytics-storage GRANTED status. Unknown, denied, not applicable and not configured are intentionally blocked. The site does not fabricate consent or replace the published CMP. If a later consent UI opens or an updated choice arrives after the direct tag loads, it disables this destination until a reload can re-evaluate consent.

The account-level Google advertising and analytics Consent Mode switches were previously off. Account-wide changes require separate approval. With settings off the new stream may remain silent. Regions not served by the European message, including Pakistan and the US, may also remain silent; this privacy-first rollout is not global coverage. Do not enable tracking outside the consent mechanism by treating NOT_APPLICABLE as consent. A later approved plan can provide explicit regional consent.

Enhanced measurement on the new stream is intentionally disabled, and email and q URL query redaction are enabled. Keep it so; these settings alone do not sanitize page titles. The app emits one manually scoped page view for a known clean route after permission, supplies static page titles and origin-only initial referrer, and sets advertising signal options off. It sends no custom tool-success, search, form, filename or free-text analytics events. Google tags may still generate their own standard lifecycle events. The unknown GTM container could implement other collection; inspect its tags, variables and consent checks separately before making an account-wide privacy assurance.

## Release test (no test hits to historic streams)
1. Run npm test, npm run lint, npm run build; inspect static search metadata/noindex. The unit tests simulate the callback, destination and browser primitives without network. Browser tests should use a local isolated build with external collect endpoints and Gmail navigation intercepted; use only fabricated data.
2. Confirm initial legacy /?q=... is replaced by /search before third-party tags load, and search works with no visitor query in URL, title, meta description or referrer. The host sees the original HTTP request before this browser cleanup.
3. Submit a fictional contact form only in an isolated browser; the draft is opened only by an explicit click, no personal-data-bearing fallback href. Do not send any email.
4. With separately approved CMP settings and controlled test/debug session, verify denied/unknown does not load or send to the new stream; on explicit grant verify the new tag ID and one page view per route (including SPA navigation), no query/fragment or raw input. Confirm revocation stops tracking and reload rechecks. No claim of verified live tracking until tested.
5. Verify GTM, Ads and CMP separately; investigate old destinations before removing anything. Check new GA4 Realtime after authorized live deployment and qualifying consent, not by artificially generating traffic.

Official references:
- https://developers.google.com/funding-choices/fc-api-docs
- https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- https://developers.google.com/tag-platform/devguides/datalayer
- https://support.google.com/analytics/answer/6366371
- https://support.google.com/adsense/answer/16053245
