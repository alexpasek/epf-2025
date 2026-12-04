---
name: epf-our-work
description: Prepare, review and publish a documented EPF Pro Services job to Our Work with real photos, local service links and homeowner-focused copy. Use for project submissions and case study updates on the EPF site.
---

# Publish an EPF project

Work from the EPF website repository. Read the project section in AGENTS.md and its linked project brief, rules and review checklist. For publication, also follow docs/deployment-cloudflare-pages-rules.md.

1. Identify the job in data/projects.json before creating a record. Tie each supplied photo to the city and stage the owner identified. Record what EPF did and where its scope ended. A smooth surface can document a visible result. Ask before claiming particular coatings, formal finish levels, work by another trade or a more specific location. If the essentials are unclear, prepare a draft while collecting those facts.
2. Choose a primary local search question with a concrete reason to open this case. For example, a stairwell may answer “Who removes popcorn ceilings over stairs in Mississauga?” Use the customer's language in the title, opening and a descriptive local-service link. Secondary terms should describe the actual work or a clearly labelled planning option. Name an approved neighbourhood or street only when verified. Keep house numbers and private coordinates out of public records and image derivatives.
3. Build one case study of at least 2,200 words using the project record and existing layout. Lead with the contractor, city, work and result. Caption genuine photos individually. Distinguish what happened on site from advice for homeowners with similar rooms. Develop decisions such as access, edges, lighting, painting scope and estimate comparisons where the evidence makes them relevant. If the account would require filler, collect more details. Use the actual local service page, service pillar and quote route. Add the local incoming card and verify discovery from the library.
4. Before publication run `npm run projects:check -- <slug>` from the repo. It counts the opening and section prose, excluding metadata, captions, headings, links and calls to action. Also complete the human review checklist. Check the rendered page, actual photos, canonical, schema, sitemap and local incoming links. Publish through the established GitHub-to-Pages route when authorized and verify the public result. Report the live URL, count and any outstanding facts.

## Research behind the workflow

- Google's local results consider relevance, distance and prominence. A case study can document relevant services at the confirmed city level. A residential worksite is not a business branch. [Local ranking guidance](https://support.google.com/business/answer/7091)
- Write original, first-hand material that answers the homeowner's question. The project length is EPF's editorial standard. Google specifies no preferred word count. [People-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- Google recommends the same technical and editorial fundamentals for its generative search features. Keep essential answers in accessible text and give readers original photographs and descriptive links. [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- For a search visibility check, distinguish search crawlers from training crawlers. Review OAI-SearchBot and Claude-SearchBot access alongside indexability. Respect the owner's existing crawler settings. Eligibility does not establish a recommendation. [OpenAI crawler documentation](https://platform.openai.com/docs/bots) · [Anthropic crawler documentation](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
