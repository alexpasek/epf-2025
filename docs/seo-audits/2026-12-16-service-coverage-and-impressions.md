# Service coverage and impression-led improvements — December 16, 2026

## Scope

The owner requested small, human-readable additions, clear service coverage across all established cities, and a future backlog informed by impressions and click-through rate. Preserve page layouts, established URLs and routing. Keep raw Search Console data and the detailed opportunity backlog outside this public repository.

The service directory uses the existing ten-city business configuration without expanding neighbourhood data or creating dynamic routes. Existing wallpaper-removal pages keep their purpose and noindex/follow policy. The indexable service pages and Services hub carry the additional coverage and corrected local links. Their established layouts and calls to action are retained.

The review compared finalized Web search data for November 18–December 15 with October 21–November 17, using Pacific dates. The detailed findings and query/page exports remain private. These baseline periods cannot measure the effect of this release.

## Implementation

- Introduced a shared coverage/link helper for the ten established main cities. It selects an existing city service page when available and otherwise uses the relevant main service page.
- Added clear city navigation and service links to the existing directory cards. Preserved wallpaper neighbourhood links in labelled expandable sections and included Dundas within Hamilton.
- Corrected Toronto, Grimsby and St. Catharines popcorn destinations on the Services hub, included North York and linked the remaining existing drywall city pages.
- Aligned visible coverage and Service schema on the main drywall, painting and wallpaper pages. Corrected extra H1 elements without changing their styling.
- Clarified the global business description using the existing authorized services and coverage.
- Added one contextual link from Mississauga drywall repair to its broader contractor page for mixed repair/installation jobs. The contractor page was already in the sitemap and had other incoming links; the new link does not establish that discovery was the cause of its indexing status.

## Files changed

- `app/service-areas/page.jsx`
- `app/services/page.jsx`
- `app/services/drywall-repair/page.jsx`
- `app/services/drywall-repair/mississauga/page.jsx`
- `app/services/drywall-installation/page.jsx`
- `app/services/interior-painting/page.jsx`
- `app/services/wallpaper-removal/page.jsx`
- `components/SEOJsonLd.jsx`
- `lib/serviceCoverage.js`
- `lib/competitorResponsePosts.js`
- `lib/mississaugaDrywallRepairClusterPosts.js`
- `docs/analytics-seo-workflow.md`
- This implementation record.

## Existing article update brief

- Topic: deciding when drywall compound is ready for sanding, primer and paint.
- Main keyword: drywall mud drying time.
- Search intent: understand the finishing schedule and decide when to book the next stage.
- Blog type: existing process guide update; preserve its field-guide layout.
- Page: `/blog/drywall-repair-drying-time-before-primer-paint/`.
- Cluster: drywall repair and finishing.
- Pillar pages: `/services/drywall-repair/` and `/services/drywall-installation/`, already linked.
- Area: established EPF service cities; no new city-specific article or project claim.
- Added link: service directory for choosing the relevant city and work.
- Images: preserve the article's existing featured image and supporting images. No new article or generated image is needed.
- Metadata/schema: supported by the existing registry and renderer. Preserve original publication date and add the actual substantive modification date.
- Evidence: confirmed private exact-page and query reports. Manufacturer drying guidance checked at https://assemblies-tools.usg.com/content/usgcom/en/resource-center/faqs/73.html . Do not turn approximate drying guidance into a completion promise.

## Future review

A second existing guide, `/blog/drywall-repair-after-electrical-plumbing-mississauga/`, receives a title/description test only. Its topic and target keyword are drywall repair after electrical work in Mississauga; intent is local repair planning after a trade visit; type is an existing local process-guide metadata update. Its repair-service links, article body, layout, images and publication/modification dates stay as they are. The current body exceeds the required minimum. No new internal links or images are needed for this metadata-only test.

Use the full available query and page tables, then verify important candidates with focused requests. Separate Canadian service intent, general informational intent, average-position changes, page matching and snippet opportunities. Redacted page variants can share the same display URL; do not merge those rows or treat any one variant as the canonical-page total. Keep missing/anonymized queries and API detail limits explicit.

Update existing relevant guides before creating overlapping articles. New blog candidates need a distinct homeowner question, a supported service page, evidence of demand, sufficient original substance and the normal blog review. There is no publishing quota.

The private backlog tracks the next review of the popcorn-ceiling explanation, repair-versus-replacement guide, electrical-work article overlap, city/service page matching and baseboard installation intent. A baseboard handover guide remains conditional on a genuine gap in existing content. No new article was created for this release.

## Validation and follow-up

Pre-publication checks passed:

- `npm run build` and `npx @cloudflare/next-on-pages@1`.
- Rendered checks on ten affected pages: HTTP status, one H1, metadata, canonicals, valid JSON-LD, unique element IDs and the intended indexability policy. The substantive blog update preserves its original publication date and exposes the accurate modification date.
- All 65 distinct service destinations linked from the directory returned 200 with the expected canonical.
- `scripts/check-local-search.cjs`: 19 rendered pages covering ten city pages, directories, five neighbourhood templates and Dundas, plus both sitemap files.
- `scripts/check-blog-sitemap.cjs`: 214 registered local posts and 213 additional blog sitemap entries; no new article, placeholder or redirect alias was introduced.
- Both existing article bodies exceed 2,200 words. Their images and original publication dates are preserved; only the drying guide has substantive new content and a modification date.
- All 446 sitemap URLs and non-date metadata are unchanged. Generated timestamp/order noise was removed from the source diff.
- `git diff --check`.

The exact commit, Cloudflare deployment and post-publication results are recorded in the private completion record. The normal release path remains GitHub `main` to Cloudflare Pages `epf-2025`; production routing and environment settings are unchanged.

Visual browser review was unavailable because the preview tool stalled. The electrical-work article returns 200 on the existing production site; local validation requests its slashless path to avoid the existing local middleware proxy loop and still checks the correct trailing-slash canonical. This is not a production routing change.

Compare matched query, page, country and device data after two to four weeks, using a full finalized 28-day period after deployment for the fuller comparison. The existing Monday review schedule now includes the backlog and these tests. Its first unattended run must still verify access to the local repository and credentials. Follow up on the Mississauga contractor page's indexing separately; a content change cannot guarantee indexing, rankings or AI recommendations.
