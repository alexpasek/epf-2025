const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadLocalBlogPosts } = require("./load-local-blog-posts.cjs");
const sitemap = require("../next-sitemap.config.js");
const redirects = require("../data/oakvilleRedirects.json");
const generated = require("../data/generated-posts.json");

async function main() {
  // Deployment endpoints must not affect the checked-in sitemap manifest.
  process.env.GENERATED_POSTS_ENDPOINT = "https://example.invalid/no-build-network";
  const posts = await loadLocalBlogPosts();
  const slugs = new Set(posts.map((post) => post.slug));
  const entries = await sitemap.additionalPaths();
  const blogEntries = entries.filter((entry) => entry.loc.startsWith("/blog/"));
  const blogPaths = new Set(blogEntries.map((entry) => entry.loc));
  assert.equal(blogPaths.size, blogEntries.length, "Duplicate blog sitemap entries");

  for (const topic of ["drywall-repair-before-painting", "drywall-repair-before-selling-home", "corner-bead-drywall-repair", "drywall-tape-repair"]) {
    assert.ok(!slugs.has(topic), `${topic} is a template, not a published article`);
    assert.ok(!blogPaths.has(`/blog/${topic}/`), `${topic} must not enter the sitemap`);
    for (const city of ["oakville", "burlington", "ancaster", "grimsby"]) {
      const slug = `${topic}-${city}`;
      assert.ok(slugs.has(slug), `Missing actual city article: ${slug}`);
      assert.ok(blogPaths.has(`/blog/${slug}/`), `Missing city article from sitemap: ${slug}`);
    }
  }

  for (const post of generated) {
    if (post.slug && post.title && !redirects[`/blog/${post.slug}/`]) {
      assert.ok(slugs.has(post.slug), `Missing generated fallback post: ${post.slug}`);
    }
  }
  for (const post of posts) {
    const url = `/blog/${post.slug}/`;
    const explicitPage = path.join(__dirname, "..", "app", "blog", post.slug, "page.jsx");
    if (!fs.existsSync(explicitPage) && !redirects[url]) {
      assert.ok(blogPaths.has(url), `Actual article omitted: ${url}`);
      assert.equal(blogEntries.find(entry => entry.loc === url).lastmod, post.dateModified || post.date,
        `Incorrect blog modification date: ${url}`);
    }
  }
  for (const entry of blogEntries) {
    const slug = entry.loc.slice("/blog/".length, -1);
    assert.ok(slugs.has(slug), `Sitemap contains an unregistered article: ${entry.loc}`);
    assert.ok(!redirects[entry.loc], `Sitemap contains a redirected article: ${entry.loc}`);
    assert.ok(!/\.(?:png|jpe?g|webp)-\d+$/.test(slug), `Photo key treated as article: ${slug}`);
  }
  for (const url of ["/thank-you", "/thank-you/"]) {
    assert.equal(await sitemap.transform(sitemap, url), null, "Noindex thank-you URL must be excluded");
  }
  assert.equal((await sitemap.transform(sitemap, "/services/drywall-repair/")).priority, 0.8);
  assert.equal((await sitemap.transform(sitemap, "/popcorn-ceiling-removal/toronto/")).priority, 0.9);
  console.log(`PASS: ${posts.length} actual local posts, ${blogPaths.size} additional blog URLs; generated fallback, city expansion, redirects and canonical service priorities verified.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
