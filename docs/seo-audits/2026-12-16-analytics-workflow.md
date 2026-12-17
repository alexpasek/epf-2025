# Analytics workflow and measurement repair — December 16, 2026

## Purpose

The owner requested durable instructions and recurring Analytics-informed website improvements. The review connected the official read-only Google Analytics integration to the EPF property and checked the live site's measurement implementation. Detailed reports remain in the owner's private local Analytics folder, outside this repository.

## Verified implementation gaps

- The inspected live Google tag configured Google Ads, without a visible GA4 destination.
- The shared quote form did not send a successful-enquiry event to Analytics.
- Existing landing-page form events did not provide a consistent GA4 lead event across the site.
- Most phone links lacked an Analytics click event; a phone-link click is not a completed call.
- Drywall landing-page buttons inherited a popcorn-ceiling service label.
- The stream's enhanced history-based page-view setting is disabled, so Next.js client navigation needs explicit measurement after the initial page load.

## Changes

- Add the verified EPF GA4 destination to the existing Google tag on production hostnames, preserving the Ads destination. Disable Google signals and advertising personalization for the GA4 configuration.
- Use a shared, restricted event helper for `generate_lead`, `click_to_call` and subsequent route `page_view` events. Custom event payloads contain controlled labels and page paths, not form fields, uploaded files or URL query strings.
- Record a lead only after the server confirms a successful request. Keep tracking failures from blocking confirmation or navigation.
- Keep the Google tag's initial page view and campaign attribution. Record later pathname changes once, with a controlled previous-page referrer. Reassess this implementation before enabling enhanced history tracking to avoid duplicate page views.
- Record phone-link clicks globally and correct the drywall service labels.
- Explain the measurement in the privacy policy.
- Add `scripts/analytics-review.py` for private, aggregate, read-only reports and `docs/analytics-seo-workflow.md` for future requests.

No new blog, city-swapped page, pricing change, Google account-setting change or ranking claim is part of this work. Future website changes depend on useful evidence and the relevant content rules.

## Recurring review

The existing EPF market brief was updated to **EPF Analytics & SEO Review**, keeping its Monday morning schedule at 08:00 America/Toronto. The first scheduled review of each month includes a deeper assessment. The active schedule is verified; unattended access to the connected Mac still needs verification on the first scheduled run. Missing access must be reported rather than treated as a completed review.

## Validation and follow-up

- The collector completed authenticated, read-only Admin and Data API requests. Independent checks covered date windows, pagination, output permissions and rejection of reports inside the public repository.
- The tracking checks exercise successful and failed form submissions, blocked measurement, phone navigation, route changes, production-host restrictions and payload privacy without sending emails or live Analytics events.
- `node scripts/check-analytics.cjs` passed 21 form scenarios plus configuration, route, phone, label and privacy checks.
- `npm run build` passed, generating 566 pages. `npx @cloudflare/next-on-pages@1` passed and produced the Pages artifact. Existing nonfatal image, browser-data and prerender warnings remain.
- Sitemap validation confirmed the same 446 URLs and metadata; generated timestamp/order noise was removed from the source diff.
- Production publication follows these checks. The exact commit's Pages status and live verification result are retained with the private review notes after deployment.
- Verify collection from genuine visits after deployment. Standard reports may take 24–48 hours to process. Treat submitted leads and phone-link clicks separately, and use the lead event count until the relevant key event is configured in Analytics.
- Review changes using complete, comparable periods; do not attribute a short-term traffic movement to this deployment without supporting evidence.

References: [Google Analytics data freshness](https://support.google.com/analytics/answer/11198161), [Google's generative AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
