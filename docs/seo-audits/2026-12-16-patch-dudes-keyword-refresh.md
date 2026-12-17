# Patch Dudes topic research and EPF keyword refresh — 16 December 2026

## Scope and planning

The owner requested competitor keyword and thematic research, original EPF wording, and local/human/AI-search targeting. This is an update to existing guides and their discovery/metadata, not a commission for new articles or duplicated competitor posts. No new article route, generated image or project claim is planned. Existing images and layouts are reused. Each selected guide already exceeds 2,200 words of article prose when its visible quick answer and FAQs are included; final checks will count the updated rendered prose.

| Existing EPF guide slug | Main keyword / topic | Intent and blog type | City / cluster | Main service and supporting links |
| --- | --- | --- | --- | --- |
| dustless-popcorn-ceiling-removal-oakville | dustless popcorn ceiling removal Oakville; dust control and HEPA sanding | Local service research; process-guide update | Oakville / popcorn ceiling removal | /services/popcorn-ceiling-removal/; /popcorn-ceiling-removal/oakville/; HEPA containment and preparation guides; quote |
| repaint-wall-after-drywall-repair | repaint wall after drywall repair; paint touch-up blending | Repair decision; comparison-guide update | GTA / drywall repair and interior painting | /services/drywall-repair/; /services/interior-painting/; appropriate existing local service pages; patch visibility and quote guides |
| plaster-repair-vs-drywall-replacement-mississauga | plaster repair vs drywall replacement Mississauga; identifying mixed wall surfaces | Local repair decision; comparison-guide update | Mississauga / drywall repair and installation | /services/drywall-repair/mississauga/; /services/drywall-installation/mississauga/; repair-vs-replacement and quote guides |
| can-drywall-be-patched-and-painted-in-one-day | multiple drywall holes; same-day drywall repair planning | Timeline/pre-estimate research; process-guide update | GTA / drywall repair | /services/drywall-repair/; appropriate existing local page; drying-time and quote guides |
| drywall-patch-repair-mississauga | nail pop repair Mississauga; multiple drywall patches | Local problem solving; repair-guide update | Mississauga / drywall repair | /services/drywall-repair/mississauga/; crack repair, trade openings, paint boundary and quote guides |
| how-to-compare-drywall-repair-quotes-occupied-home | compare drywall repair quotes; specialist repair scope | Contractor selection/pre-estimate research; comparison-guide update | GTA with existing Mississauga context / drywall repair | /services/drywall-repair/; /services/drywall-repair/mississauga/; quote inclusions, one-day planning and inspection guides |

For each guide: improve a small number of natural keyword variants in metadata, excerpts/short answers, relevant sentences or original FAQs; maintain the article's existing purpose. Do not copy competitor headings, prose, examples or article structure. Preserve publication dates and use the actual modification date only for changed guides. Metadata, Article/BlogPosting, visible FAQ and breadcrumb schema are supported. Existing original illustrations remain; no images or image prompts are required for this keyword-only update.

## Competitor evidence

Direct checks of the live index and article metadata found these recent topics. Published/modified dates are publisher-declared, not independent proof of a substantive edit. Cached search results were older than the live site.

| Source | Published | Modified | Opportunity |
| --- | --- | --- | --- |
| https://patchdudes.com/what-does-dustless-popcorn-ceiling-removal-mean/ | 2026-12-09 | 2026-12-15 | Clarify realistic containment, extraction and cleanup scope. |
| https://patchdudes.com/patch-walls-without-repainting-entire-room/ | 2026-12-04 | 2026-12-10 | Help homeowners agree on touch-up, one-wall or room painting boundaries. |
| https://patchdudes.com/plaster-or-drywall/ | 2026-12-01 | 2026-12-09 | Connect uncertain or mixed substrates to repair planning without invasive DIY identification. |
| https://patchdudes.com/can-multiple-wall-and-ceiling-holes-be-repaired-in-one-visit/ | 2026-11-29 | 2026-12-03 | Explain scheduling several openings and material readiness separately. |
| https://patchdudes.com/handyman-vs-drywall-specialist/ | 2026-11-21 | 2026-12-03 | Select contractor capabilities from the actual repair and finish scope. |
| https://patchdudes.com/nail-pops-in-drywall/ | 2026-11-17 | 2026-12-01 | Address recurring fastener marks and assessment before refinishing. |
| https://patchdudes.com/what-should-a-finished-drywall-repair-look-like/ | 2026-11-10 | 2026-12-01 | Connect to EPF's existing finish and inspection guidance. |
| https://patchdudes.com/how-to-compare-drywall-repair-quotes/ | 2026-10-23 | 2026-10-23 | Compare equivalent repair boundaries, protection and finish stages. |

Research is topic discovery, not evidence of keyword volume, competitor traffic or ranking causation. Competitor references remain in this internal report, outside homeowner articles.

## Search and local implementation

- Apply useful phrases in visible context and descriptive metadata; do not add a keywords meta tag or visible SEO keyword dump.
- Let the blog's own search recognize relevant article keyword synonyms.
- Make all ten confirmed principal service cities visible in the blog coverage text without city-swapping articles.
- Keep direct answers, service links, article facts, visible FAQs and corresponding structured data consistent.
- Preserve existing canonical URLs, indexability, publication dates and valid sitemap entries.
- Use accurate dateModified values for the six changed guides.

Google's guidance treats AI-search optimization as part of ordinary, people-first SEO; no special AI schema is required. Google's web ranking does not use the keywords meta tag. OpenAI documents OAI-SearchBot for search discovery separately from its training crawler. The site's robots.txt currently allows general crawling; robots policy does not establish actual crawler access through all CDN rules or guarantee AI citations.

Sources: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide ; https://developers.google.com/search/blog/2009/09/google-does-not-use-keywords-meta-tag ; https://developers.openai.com/api/docs/bots

## Validation and limitations

Implemented six existing-guide updates across five content data files, plus the shared blog renderer, index and browser. The Next production build, sitemap regression and all nine service/related-link destination checks pass. The sitemap retains the same 446 URLs. The 214-record blog registry contains exactly six changed articles; other records, publication dates, routes and images are preserved. The required Cloudflare Pages build passes. Rendered checks pass for all six guides: 200 status, one H1, self-canonical/indexable pages, original publication dates, current modification dates, visible short answers, matching FAQ schema, body word counts above 2,200, valid new links and corrected organisation author typing. Blog city coverage, sitemap membership and the previous false-image-URL 404 fix also pass. Search synonym/filter/reset behavior was verified against the actual browser component. Post-deployment live verification remains the final release check. GSC Wizard returned subscription_required, so private Search Console clicks, impressions and ranking measurements are unavailable. An active plan/trial and connected Search Console account are needed to restore that connector; no paid upgrade is necessary for the source/live-page improvements in this task.

## Files and completed editorial changes

- `lib/oakvillePopcornGapPosts.js`: Oakville dust control, HEPA collection and cleanup responsibility terms; main service link and one practical FAQ.
- `lib/searchConsoleOpportunityPosts.js`: Mississauga plaster/drywall identification and mixed-surface repair terms; non-invasive photo guidance and one FAQ.
- `lib/november2026RepairPlanningPosts.js`: multiple-hole scheduling and contractor-scope comparison in the two existing guides; links to patch and finish-inspection guidance.
- `lib/mississaugaDrywallRepairClusterPosts.js`: Mississauga nail-pop/screw-pop and multiple-hole repair terms, direct answer, main repair/repainting links; actual access questions replace unsupported neighbourhood assumptions in this guide only.
- `lib/september2026HomeownerPosts.js`: paint touch-up and full-wall repaint terms; existing Toronto drywall contractor link.
- `app/blog/[slug]/page.jsx`: accurate modification dates in visible labels and metadata/schema; EPF organisation author typed correctly; raw keyword-list panel removed while useful article keyword data remains.
- `app/blog/page.jsx` and `app/blog/BlogBrowser.jsx`: keyword synonyms work in the homeowner search; coverage text includes all ten main cities and links to the existing indexable ceiling-service directory.
- `public/sitemap-0.xml`: normal build regeneration; no URL additions/removals.

Internal-link additions/placements connect `/services/popcorn-ceiling-removal/`, `/services/drywall-repair/`, `/services/drywall-contractor/toronto/`, `/blog/smooth-ceiling-inspection-checklist/`, `/blog/drywall-patch-repair-mississauga/`, and `/blog/repaint-wall-after-drywall-repair/`. Existing city service links and quote links remain. No competitor links were placed in homeowner content.

Images and image prompts: none added; existing illustrations retained. No new article, replacement article structure, fabricated project, special AI schema or keywords meta tag was created.

Manual follow-up: monitor Search Console and enquiries after recrawling; actual ranking, traffic and AI-citation effects are not established by these code and content checks.
