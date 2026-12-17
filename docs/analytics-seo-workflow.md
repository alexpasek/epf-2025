# Analytics review and website improvement workflow

## Trigger and authorization

Treat **"check analytics data"** as a request to collect current data, assess the website, implement justified routine improvements, validate them and publish within the scope below. The owner has authorized this recurring workflow; do not ask again for routine changes already covered. A review may conclude that no change is warranted. There is no weekly publishing quota.

Follow the root [AGENTS.md](../AGENTS.md), the applicable content rules, and [Cloudflare Pages deployment rules](deployment-cloudflare-pages-rules.md). Keep the [SEO agent architecture](seo-agent-architecture.md) separate from the public app. This workflow does not change the daily blog agent's approval gates: generated drafts still need `approved_by_user: true` and status `approved` before that backend can publish.

## Connection and private reports

| Setting | Value |
| --- | --- |
| Analytics connection | Official Google Analytics `analytics-mcp`, read-only local setup |
| GA4 property | `375828312` — EPF Pro Services |
| Verified property reporting timezone | `America/Dawson_Creek` |
| Website measurement ID | `G-P7TVGPRXG1` |
| Google Cloud project | `my-project-gmbapi-468403` |
| Local installation | `/Users/alex/.local/share/epf-google-analytics/` |
| Credential file | `/Users/alex/.local/share/epf-google-analytics/credentials.json` |
| Collector | `scripts/analytics-review.py` |
| Private report directory | `/Users/alex/.local/share/epf-google-analytics/reports/` |

Use the configured read-only connection. Never print or copy credential contents, tokens, customer details or raw analytics reports into this repository, website, commit messages or public documentation. Keep local credentials and reports outside the checkout. No paid GSC Wizard subscription is required for this workflow.

From the repository root, run:

```bash
/Users/alex/.local/share/epf-google-analytics/venv/bin/python scripts/analytics-review.py
```

The collector accepts `--as-of YYYY-MM-DD` for a reproducible review and `--output /absolute/file.json` for an explicit private report path. Keep that output outside this public repository. Record the actual collection result; an empty response or failed connection is not zero traffic.

## Direct Search Console access

Use the separately approved `webmasters.readonly` credentials at `/Users/alex/.local/share/epf-google-search-console/credentials.json`; do not replace the GA credentials. Reuse the existing analytics Python environment:

```bash
/Users/alex/.local/share/epf-google-analytics/venv/bin/python -B scripts/search-console-review.py
```

The collector accepts `--as-of YYYY-MM-DD` (Pacific calendar date), `--site` (an exact accessible EPF property), `--output /absolute/private/file.json`, and `--max-rows` (100–50,000; default 2,000 detailed rows per report and window). Its default private output is `~/.local/share/epf-google-search-console/reports/search-console-review-YYYY-MM-DD.json`, written atomically with file mode `0600`. Keep queries, page-level metrics and complete reports outside Git and public documentation, even after sanitization.

**Connection status, December 16, 2026:** direct API access and a completed private collection are verified. `sites.list` returned `siteOwner` access for both `sc-domain:epfproservices.com` and `https://epfproservices.com/`; the collector selected the domain property. The report at `/Users/alex/.local/share/epf-google-search-console/reports/search-console-review-2026-12-16.json` has file mode `0600` and contains all six core reports for both comparison windows. Optional sitemap and generative AI requests also succeeded. If `SERVICE_DISABLED` recurs, check that the Search Console API is enabled in `my-project-gmbapi-468403`; that error alone does not call for new OAuth consent.

Run this collector alongside GA for the existing weekly review and deeper monthly review, using a fresh private report each time. Verify the selected property and actual report date before using it. The successful manual collection does not establish scheduled-executor access to these separate credentials; apply the prerequisite and blocked-run rules below.

Before collecting traffic, call `sites.list` and inspect exact `siteUrl` values and permissions. Prefer accessible `sc-domain:epfproservices.com`, then exact `https://epfproservices.com/`. The collector accepts `siteOwner`, `siteFullUser` or `siteRestrictedUser`; an explicit `--site` must match a returned eligible EPF property. Stop if no suitable property is accessible. Never guess a property or add overlapping domain and URL-prefix totals. [Google's property discovery reference](https://developers.google.com/webmaster-tools/v1/sites/list)

Use `dataState: final` and Pacific dates (`America/Los_Angeles`). The collector checks the last 35 completed Pacific days, then ends the current 28-day window on the latest returned final day **with data**; the prior 28 days immediately precede it. Record both inclusive windows. Dates without data are omitted, so this endpoint is not proof of Google's processing cutoff. If no recent rows are returned, report that limitation instead of inventing a comparison. Keep these dates distinct from the GA timezone and lag convention above. [Search Analytics date and final-data rules](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)

The verified December 16 review used **November 18–December 15, 2026**, compared with **October 21–November 17, 2026**, all inclusive Pacific dates. Recompute future windows from returned final data; do not reuse these historical dates.

Use the separate unfiltered property totals for the overall comparison. Query and page tables are diagnostic detail: API limits, collector caps and aggregation differences can prevent their sums from matching totals. Anonymized queries are omitted from query rows but can contribute to unfiltered totals. Record truncation and filters; do not treat a missing query as zero demand. Before changing a page based on its trend, verify the comparison with focused, identically filtered requests and retain any unresolved discrepancy in the private findings. [Google's reporting limits](https://developers.google.com/webmaster-tools/v1/how-tos/all-your-data) and [query privacy explanation](https://developers.google.com/search/blog/2022/10/performance-data-deep-dive)

Search Console clicks and impressions are not GA sessions. These reports do not establish Maps positions or AI brand mentions. Optional `--include-ai` requests Google's `generativeAi` scope only when supported by the live API; unsupported or unavailable results are a limitation, not zero visibility. These Google AI results are a subset of overall Search performance and must not be added to it. This optional report is not required for the core review and does not measure all assistants or brand citations. Verify current API capability before interpreting it. [Search Analytics scope reference](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)

Expected HTTP, connection or authorization failures in optional sitemap or AI requests retain the completed core reports and record the limitation. Required-report failures, invalid responses and unexpected code errors stop collection without saving a new report. Check the report's collection timestamp after a failed run so an older file is not mistaken for fresh data.

## Schedule and date windows

**Schedule status: verified active configuration.** The existing automation `6abc7a38d2b08191a8eeb5f18ef53602` was updated to **EPF Analytics & SEO Review**, retaining its market brief requirements. It runs on **Monday at 08:00 America/Toronto**, with flexible execution timing. The next scheduled run at verification is **December 21, 2026, at 08:00 EST**. Do not create a second overlapping schedule. Run a deeper monthly review on the first scheduled run of each calendar month.

The automation inherits its environment selection; its returned `environments` value is `null`. Access from the scheduled executor to the connected Mac, repository, local Python environment and credential file is not yet confirmed. Verify these prerequisites on the first scheduled run. If any is unavailable, report the specific blocker. An active schedule and a successful manual GA read do not prove that unattended execution works. Never claim to have collected data, reviewed the website or published a change when the run could not perform those steps.

Use two adjacent 28-day windows. Exclude the current incomplete day and the two most recent completed days. For an as-of date of December 16, 2026, compare November 16–December 13 against October 19–November 15. The review's as-of date uses Toronto time; GA4 aggregates the requested dates in the property's `America/Dawson_Creek` timezone. Record both inclusive windows and both timezones; do not silently change the property setting. These windows reduce recent processing effects; they do not prove every metric is final.

## Review steps

1. Confirm the property, reporting timezone, website stream and available metrics. Check whether lead-related events are actually configured and credible before using them as conversions. Missing tracking is a finding to investigate, not evidence of poor service demand. If reports are empty, prioritize verifying collection before drawing SEO conclusions or rewriting pages.
2. Compare traffic acquisition, organic landing pages, engagement, devices and available lead actions across the two windows. Report absolute counts and denominators alongside changes. Separate channel changes, campaign effects and measurement gaps from website performance. Small samples can justify monitoring instead of an edit.
3. Cover all ten principal service areas: Toronto, Mississauga, Oakville, Burlington, Hamilton, Milton, Etobicoke, North York, Grimsby and St. Catharines. Review the relevant service and city landing paths. GA's approximate visitor city is not the same as the city targeted by a page or requested by a customer.
4. Inspect the affected live pages before proposing work: content and intent, canonical URL, indexability, links, headings, metadata, mobile usability and the quote path where relevant. Use current competitor pages to understand useful homeowner questions, never to copy their prose or infer their traffic.
5. Prioritize a small set of supported fixes. State the observation, plausible explanation, proposed change and metric or check that will evaluate it. Correlation alone does not prove what caused a change.
6. In the monthly review, assess longer trends and previous changes, compare an equivalent prior-year period when available, check city/service coverage, and revisit measurement gaps. Avoid repeatedly rewriting pages before enough comparable data exists.

GA4 does not supply Google search queries, organic ranking positions, Google-selected canonicals or Maps rankings. Use current Search Console access or owner-provided exports for those questions, recording export dates and filters. If unavailable, complete the GA and website work and state the limitation. Do not infer rankings from sessions or promise top positions.

AI referral traffic is directional: referrers may be missing or grouped with direct traffic. It does not prove how often an assistant mentioned EPF or measure all AI-driven visits. Do not promise AI citations or fabricate visibility metrics.

For enquiries, use verified successful `generate_lead` event counts until that event is configured as a key event; do not substitute generic key-event or `purchase` totals. A `click_to_call` event records a phone-link click, not a completed call or confirmed lead. Review the stream's website URL, timezone, currency and key-event configuration separately if they do not match the business. Account cleanup is a manual follow-up requiring its own authorization. Verify collection before marking `generate_lead` as a key event, and document how any timezone or currency correction affects comparisons. Keep the detailed baseline and unresolved settings in the private audit.

## Changes covered by this workflow

### Impression review and the improvement backlog

The owner's December 16 follow-up asks for focused additions with natural contractor language and good usability. Preserve existing layouts and established page purposes. Avoid broad rewrites, repeated city lists, or inserting every keyword variant. Maintain accurate coverage across all ten principal cities and Dundas, using `lib/serviceCoverage.js` for links to existing service pages; the neighbourhood dataset is not a complete service-area list and must not be expanded merely to generate routes.

Review every available query/page row from the fresh report, not only the first rows sorted by clicks. Add a separate Canada-filtered query comparison for local decisions, paginate when needed and record any limits. Classify informational versus service intent, target city, relevant service, sample size, position and current destination. Anonymized and internally omitted queries remain unavailable; never claim to identify every impression. Redacted page URLs may collide after query parameters are removed: do not merge those displayed rows or select one as the full page total. Use exact-page requests to validate actionable candidates.

Use `~/.local/share/epf-google-search-console/reports/seo-opportunity-backlog.md` as the private working list. Keep stable item IDs, priority, status, target page, natural keyword/topic, source dates and filters, verified observation, proposed addition, existing-content overlap, publication date and the next evaluation. Link the supporting private reports. Refresh the list each weekly review and revisit coverage/content gaps during the monthly review. Do not publish business metrics or raw query exports in this repository.

Prioritize verified technical/navigation gaps first. For high-impression, low-CTR rows, distinguish page/intent/position problems from a plausible snippet issue. Compare matched queries, country and device, and inspect the live page and current results before changing it. Any sample or CTR thresholds are triage choices, not universal benchmarks or promised extra clicks. Monitor small samples and previous changes rather than forcing work. Measure relevant enquiries as well as clicks.

Before proposing a new blog, search the actual local and generated post registry for overlapping topics. Prefer a useful addition to an existing guide when it answers the same question. A new article needs a distinct homeowner purpose, credible demand, a supported service page, original substance and the normal blog requirements. Record a candidate as conditional when evidence or genuine job details are missing; do not create a duplicate to fill a schedule. No new content is owed merely because impressions are high.

Routine, evidence-supported improvements may include correcting inaccurate metadata, improving existing explanations and FAQs, useful internal links, accessible calls to action, broken links, and verified technical or usability defects. Preserve established page purposes and URLs. Reuse the site's components and patterns.

Changes to prices, business claims, service regions or URL routing require a specific owner request. Do not create new offices, reviews, certifications, guarantees or project facts. Do not change advertising spend, Google account settings or Business Profiles under this website authorization.

Create a new blog only when original evidence supports a useful topic gap and all [blog rules](rules/blog-agent-rules.md) are satisfied, including the planning brief, at least 2,200 words, appropriate service links, unique featured image, metadata and review checks. A traffic dip alone does not justify a new article. Completed-job case studies follow the Our Work rules and require genuine job evidence. Preserve original publication dates; use an accurate modification date for substantive updates.

## Validation, publishing and follow-up

- Review the scoped diff and imports; preserve unrelated workspace work. Check changed pages, links, metadata/schema and mobile behavior as applicable. Test the specific behavior changed.
- For code changes, pass `npm run build` and `npx @cloudflare/next-on-pages@1` before publishing. Publish through GitHub `alexpasek/epf-2025`, production branch `main`, to Cloudflare Pages project `epf-2025`. Do not use the old `wallpaper-removal-pro` Worker or change production routing.
- Confirm the successful Pages deployment for the published commit. Verify affected live pages and apex/www responses, expected Pages headers and absence of `x-opennext`. Follow the deployment rules for additional checks when relevant.
- Keep detailed analytics findings private. Add only a sanitized implementation record under `docs/seo-audits/`: review date and windows, supported issue, changed paths, validation, commit/deployment result and next evaluation. Exclude raw reports, private customer data and credentials.
- Report the outcome to the owner: findings, changes or reason for no change, checks, deployment status, limitations and the next comparison. For blog work, include the final-report fields required by root `AGENTS.md`. Compare subsequent completed periods before claiming improvement.
