const fs = require("fs");
const oakvilleRedirects = require("./data/oakvilleRedirects.json");
const isConsolidated = (path) => Boolean(oakvilleRedirects[`${path.replace(/\/$/, "")}/`]);
const path = require("path");
const { loadLocalBlogPosts } = require("./scripts/load-local-blog-posts.cjs");

/** @type {import('next-sitemap').IConfig} */

const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://epfproservices.com";

async function collectBlogEntries() {
    const root = __dirname;
    const posts = await loadLocalBlogPosts();
    const dates = new Map();
    for (const post of posts) {
        if (!post?.slug || !post.title || dates.has(post.slug)) continue;
        dates.set(post.slug, post.dateModified || post.date);
    }

    return [...dates.keys()]
        .filter(
            (slug) =>
                !fs.existsSync(
                    path.join(root, "app", "blog", slug, "page.jsx"),
                ),
        )
        .sort()
        .map(slug => ({ slug, lastmod: dates.get(slug) }));
}

module.exports = {
    siteUrl, // real domain comes from env in production
    generateRobotsTxt: true,
    trailingSlash: true,
    sitemapSize: 5000,
    changefreq: "weekly",
    priority: 0.7,
    autoLastmod: true,

    // only exclude things that should never be indexed
    exclude: [
        ...Object.keys(oakvilleRedirects),
        "/api/*",
        "/404",
        "/500",
        "/seo",
        "/seo-blog-agent",
        "/thank-you",
        "/thank-you/",
        "/popcorn-removal",
        "/popcorn-removal/*",
        "/service-areas",
        "/service-areas/*",
        "/locations/drywall-repair",
        "/locations/popcorn-ceiling-removal",
        "/locations/popcorn-ceiling-removal-*",
    ],

    // Transform function for discovered pages
    transform: async(config, path) => {
        // Existing redirects and noindexed directories are not canonical search URLs.
        if (/^\/(?:popcorn-removal|service-areas)(?:\/|$)/.test(path)) {
            return null;
        }
        if (/^\/thank-you\/?$/.test(path)) return null;
        // Skip template/bracket routes 
        if (isConsolidated(path)) return null;
        if (path.includes("[") || path.includes("]")) {
            return null;
        }

        // Keep hidden internal tools out of public sitemap output.
        if (path === "/seo" || path === "/seo-blog-agent") {
            return null;
        }

        // Exclude paid-ads landing pages from indexing/sitemaps
        if (
            path === "/locations/drywall-repair" ||
            path === "/locations/popcorn-ceiling-removal" ||
            path.startsWith("/locations/popcorn-ceiling-removal-")
        ) {
            return null;
        }

        // Set priorities based on path
        let priority = 0.7;
        if (path === "/") priority = 1.0;
        else if (path.startsWith("/services/popcorn-ceiling-removal")) priority = 0.9;
        else if (path.startsWith("/popcorn-ceiling-removal/")) priority = 0.9;
        else if (path.startsWith("/services/")) priority = 0.8;
        else if (path.startsWith("/blog/")) priority = 0.7;
        else if (path.includes("/quote") || path.includes("/contact")) priority = 0.9;

        return {
            loc: path,
            changefreq: "weekly",
            priority,
            lastmod: new Date().toISOString(),
        };
    },

    additionalPaths: async() =>
        [
          ...require("./data/projects.json")
            .filter(project => project.status === "published" && project.publicationDate &&
                project.images.some(image => image.featured && image.src && image.width && image.height))
            .map(project => ({
                loc: `/our-work/${project.slug}`,
                changefreq: "monthly",
                priority: 0.7,
                lastmod: project.publicationDate,
            })),
          ...(await collectBlogEntries()).filter(({ slug }) => !isConsolidated(`/blog/${slug}/`)).map(({ slug, lastmod }) => ({
            loc: `/blog/${slug}/`,
            changefreq: "weekly",
            priority: 0.7,
            lastmod,
          })),
        ],

    robotsTxtOptions: {
        policies: [{
            userAgent: "*",
            allow: "/",
        }],
        // robots.txt will automatically include:
        // Sitemap: https://epfproservices.com/sitemap.xml
    },
};
