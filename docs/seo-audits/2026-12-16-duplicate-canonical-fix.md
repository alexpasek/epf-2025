# Search Console duplicate URL repair — 16 December 2026

## Evidence

The owner's Coverage Drilldown workbook reports **Duplicate without user-selected canonical**. Its Table contains 86 unique examples; the latest Chart row is 13 December 2026 with 86 affected URLs. The original workbook was read without modification. The private report-sharing URL is intentionally not stored here.

Before deployment, all 86 examples returned HTTP 200 with no canonical tag. Of these, 82 displayed the same missing-post content.

| Examples | Cause | Correction |
| --- | --- | --- |
| 80 image-shaped blog URLs, representing 56 unique paths before slash variations | Gallery React keys combined an image path with its index. Those URL-shaped strings were emitted in serialized page data and matched every image-shaped report example. They were not actual article links or sitemap entries. | Use opaque component keys and return a real missing-page response for unknown articles. Preserve actual images and article links. |
| 2 bare drywall article names | The old sitemap regex collected topic template slugs before city suffixes were added. These were never registered articles. | Build the sitemap from the actual local post registry and return 404 for the nonexistent routes. |
| 3 quote parameter variants | The quote page omitted its canonical URL. | Canonicalize to https://epfproservices.com/quote/ while keeping quote parameters usable. |
| 1 Our Work URL without a trailing slash | The gallery omitted its canonical URL. | Canonicalize to https://epfproservices.com/our-work/. |

## Changes

- `app/blog/[slug]/page.jsx`: use Next's `notFound()` for nonexistent posts in metadata and rendering; replace four URL-shaped photo/related-link component keys with opaque keys. Actual image sources, link targets, and article prose stay intact.
- `app/quote/page.jsx`, `app/our-work/page.jsx`, `app/our-process/page.jsx`, `app/toronto/page.jsx`: add unique metadata and explicit canonical URLs. Remove hidden repetitions of Toronto from the Toronto directory page.
- `next-sitemap.config.js` and `scripts/load-local-blog-posts.cjs`: replace source-text slug guessing with the site's actual local article registry, compiled using Next's existing SWC dependency. Use checked-in generated data with no network dependency. Preserve consolidated-URL exclusions and service priorities.
- `public/sitemap-0.xml`: regenerate from the corrected collector; exclude the noindex thank-you page.
- `scripts/check-blog-sitemap.cjs`: verify the four invalid template URLs are excluded, their 16 real city variants remain included, and registry, redirect and service-priority checks pass.

The sitemap comparison adds 35 existing valid city articles and removes four nonexistent template paths plus the noindex thank-you page. No valid article, service page, image, public redirect, or business profile is removed. No article content or new image is created.

## Verification

The Next production build and required Cloudflare Pages build both pass. The local registry regression passes for 214 article records and 213 additional blog URLs. Regeneration produces 446 sitemap URLs (35 added, five removed). All 35 added URLs passed live checks for HTTP 200, one correct canonical and indexable directives before deployment. Rendered checks pass for 12 public-page variants, six missing-article responses across Googlebot and browser user agents, two real articles, and thank-you/sitemap consistency. A representative article retains identical image/source variants and link destinations after Cloudflare email protection is normalized. Post-deployment verification of all 86 export URLs remains the final release check. Before deployment, the Cloudflare Pages runtime returned 404 plus noindex for all 82 nonexistent article examples; real article samples returned 200.

Local test caveat: the existing Next blog middleware loops for some slash URLs under `next start`, while the Pages adapter handles them correctly. The installed local Pages preview returns empty 404s for prerendered static assets, so static metadata is checked with Next and dynamic article responses with the Pages runtime. Production verification must cover both before considering this complete. Neither unrelated routing behavior is changed in this repair.

## Search Console follow-up

After live verification, start **Validate fix** for this issue if no validation is already running. The sharing link grants read access only; it cannot start validation. Google must recrawl before its report reflects the deployed responses. Nonexistent article URLs should remain excluded from indexing; canonical quote variants need not be indexed separately. This repair does not establish a ranking improvement or guarantee search position.

References: [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [Search Console validation and shared-report access](https://support.google.com/webmasters/answer/7440203?hl=en).
