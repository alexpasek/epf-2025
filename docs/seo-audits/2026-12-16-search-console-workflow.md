# Direct Search Console review — December 16, 2026

## Connection and scope

The owner enabled the Search Console API and authorized direct read-only reporting for EPF. Access was verified for the domain and HTTPS apex URL-prefix properties. The collector selects the accessible domain property and keeps the separate Search Console credentials outside this repository. It does not use a paid connector or modify Google account settings.

The first completed review compares November 18–December 15, 2026 with October 21–November 17, 2026, inclusive Pacific dates and final Web data. It reads property totals independently of detailed query/page tables. An additional read of the exact URL-prefix property from the owner's shared report confirmed the property mapping; overlapping property totals are never added.

Raw metrics, search terms, page comparisons and inspection responses are retained only in the private local report directory documented in [the workflow](../analytics-seo-workflow.md). This public implementation record intentionally contains no traffic metrics.

## Saved changes

- Added `scripts/search-console-review.py`: exact property discovery, comparable date windows, pagination and explicit local truncation, separate core reports, sitemap status and optional Google AI performance.
- Reports are written atomically outside the repository with mode `0600`. Credential contents, tokens and raw API error payloads are not logged. Expected optional-request failures preserve completed core reports; invalid responses and required failures do not produce a new report.
- Updated `docs/analytics-seo-workflow.md` with verified access, interpretation limits and focused checks before acting on a page trend.
- Updated the existing EPF Analytics & SEO Review automation to use the direct collector alongside GA, preserving its Monday 08:00 America/Toronto schedule and monthly deeper review. Its next scheduled run is December 21. Scheduled-executor access to the connected Mac and credentials remains unverified; a successful manual read does not establish unattended operation.

## Indexing review and decision

Read-only URL Inspection covered the homepage, primary popcorn-removal service, ten principal city pages, Dundas, Quote, Our Work and the existing Toronto/North York route. All sixteen returned indexed PASS results with Google-selected self-referencing `.com` canonicals.

Four stored user-canonical records predate the corresponding repairs. Current live checks show a single correct canonical, HTTP 200 and no indexing prohibition. No additional canonical change is justified by those older snapshots. The two current sitemap entries report no errors; three historical 2019 OSmap submissions remain a separate account-cleanup item, not an observed current indexing block. No sitemap deletion or indexing submission was performed.

The reporting windows precede the December 16 repairs and blog updates. Keep those improvements in place, monitor recrawling and review the first fully post-change period, December 17–January 13, once final data is available. No additional public article or metadata rewrite is justified by this baseline alone.

## Validation and publication

- Live direct API collection completed; property access, core reports, optional sitemap and Google AI reports verified.
- Independent offline checks passed for property permissions, date boundaries, pagination, privacy, output-path restrictions, file permissions, retries, optional failure retention and required-failure handling. Python syntax and command help checks passed.
- `npm run build` passed, generating 566 pages. Restricted network lookups used the existing Google Maps/generated-post fallbacks.
- `npx @cloudflare/next-on-pages@1` passed. The sitemap retained the same 446 URLs and metadata; generated timestamp/order changes were excluded.
- Repository publication follows these checks. The exact commit, Pages deployment result and final live-header checks are retained with the private findings after deployment.

No Google settings, business claims, service boundaries, prices, routes, advertising campaigns or contact submissions were changed.
