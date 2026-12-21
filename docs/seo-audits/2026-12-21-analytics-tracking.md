# Analytics tracking implementation — December 21, 2026

## Scope and evidence

Owner requested small-business tracking for acquisition, clicks/destinations, enquiries and visibility. Read the root instructions, analytics workflow and Pages deployment rules. The working tree was clean before this task. Preserve public routing, design, content and existing Ads conversion actions.

Read the current GA property/stream settings with the existing read-only local connection. The connector itself returned HTTP 401; the local collector succeeded with network access. Reports stayed outside the repository. No traffic-based content changes were made. Baseline comparison windows were November 21–December 18 and October 24–November 20, 2026, using the existing property timezone; these were configuration/collection checks, not claims of SEO improvement.

## Website implementation

- Extend `lib/analytics.js` and `components/AnalyticsTracking.jsx` with safe global link/button activation, destination categories, email/SMS contact actions, quote visibility/start, form validation, scroll milestones, native FAQ disclosures and HTML video events.
- Instrument the general, popcorn and drywall forms for attempts and controlled failure categories. Preserve success-only `generate_lead` and existing Ads behavior.
- Keep initial pageview attribution and manual Next.js route views. Capture click events before bubbling handlers can stop them. No blocking of navigation or form results.
- Keep customer values and query/hash values out of custom payloads; external destinations use domains and internal destinations use page paths. No new packages.
- Enable JS API support in the existing YouTube embed URL helper without changing videos, titles, layout, autoplay or player controls.
- Update the privacy description and add a practical reporting/UTM guide.
- Extend the private analytics collector with source/medium/campaign and all landing-page reports.

## Google Analytics changes verified

- Stream URL corrected to `https://epfproservices.com`.
- Observed `generate_lead` in recent stream events; marked it as a key event. API verification confirmed it exists.
- Added seven event-scoped definitions: `placement`, `link_type`, `form_name`, `service`, `error_type`, `control_type`, `percent_scrolled`. Verified exact names through the Admin API.
- Saved email redaction and ten sensitive URL parameter keys; UI showed saved/active.
- Enabled enhanced YouTube video measurement; verified through Admin API. Other enhanced toggles remain off to avoid duplicating the custom implementations/history pageviews.
- Left existing timezone, currency, Ads settings and default purchase definition unchanged.
- Search Console was not linked; requested the required confirmation before widening access to query/performance data within GA. Existing separate Search Console collection is unaffected.

## Validation and release

- `node scripts/check-analytics.cjs`: passed, including 21 success/failure/blocked-tracking/preview-host form cases, no false leads, safe destination handling, form visibility/start/error deduplication, scroll milestones, FAQ/video events, listener cleanup and JSX compilation.
- Expanded private collector: succeeded for both configured windows; saved outside the checkout.
- `npm run build`: passed for the final website implementation (566 generated pages). Existing browser-data freshness and Edge/static-generation notices remain; no package upgrades were made.
- `npx @cloudflare/next-on-pages@1`: passed (exit 0). The adapter emitted prerender-config warnings for dynamic route templates; generated static pages and the Pages worker output were produced successfully. Verify representative live routes after deployment.
- No fake customer enquiry was sent. Live browser verification and GA receipt of newly deployed events remain separate from unit/build checks.

## Follow-up

See `docs/analytics-tracking-guide.md` for event meanings, reports, UTM examples and limitations. Check processed events after Google finishes processing, then compare complete periods in the existing weekly review. Tracking itself does not establish ranking improvement. Saved explorations, external UTM placement, completed-call tracking and CRM outcomes are distinct follow-up work.

## Production verification

Published website implementation in commit `7a3c3b948e8b5c894b572359e4ee6270e6b7705e` through GitHub `main`. The **Cloudflare Pages** check succeeded for deployment `8ba29d0b-1ae1-4a91-b8ce-d5c37d1426f6` in project `epf-2025`. The separate Workers Builds check failed; production routing was not changed.

Both apex and www returned HTTP 200 with `x-matched-path` / `x-next-cache-tags` and no `x-opennext`. The homepage, `/quote/`, `/privacy-policy/`, `/services/drywall-installation/hamilton/` and `/our-work/` returned HTTP 200. Retrieved production JavaScript contained the new event handlers, the quote page contained `data-analytics-form="quote"`, and the updated privacy description and `enablejsapi=1` embeds were present.

Live Analytics Realtime returned existing page/session/enquiry events, confirming the property receives data. Browser validation was interrupted by changing/unavailable browser windows. A later Realtime check did not show the newly added interaction names, so their end-to-end receipt is **not yet verified**. Do not mistake published JavaScript or passing mocked tests for proof of receipt. Complete the link click, form-view/start/error, scroll and video checks in a stable browser, then verify their parameters in DebugView/processed reporting. No real test enquiry or ad conversion was submitted. Any test visit that loaded used the `analytics_validation` / `internal_test` campaign labels and should be excluded from business comparisons.

Search Console linking remains pending the owner's confirmation. No saved Explorations were created; the guide supplies the report/funnel configuration. No assertion of ranking, lead-volume or revenue improvement is made.
