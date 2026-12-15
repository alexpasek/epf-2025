#!/usr/bin/env node
// Run against a built Next server or the deployed site:
// node scripts/check-local-search.cjs http://localhost:3000
const assert = require("node:assert/strict");

const base = new URL(process.argv[2] || "http://localhost:3000");
assert.ok(["http:", "https:"].includes(base.protocol), "Use an HTTP(S) base URL");
const canonicalOrigin = "https://epfproservices.com";
const citySlugs = [
  "toronto", "mississauga", "oakville", "burlington", "hamilton",
  "milton", "etobicoke", "north-york", "grimsby", "st-catharines",
];
const cityPaths = citySlugs.map((city) => `/popcorn-ceiling-removal/${city}/`);
const genericPaths = [
  "/popcorn-ceiling-removal/toronto/high-park/",
  "/popcorn-ceiling-removal/mississauga/dixie/",
  "/popcorn-ceiling-removal/milton/scott/",
  "/popcorn-ceiling-removal/etobicoke/mimico/",
  "/popcorn-ceiling-removal/north-york/willowdale/",
];
const directoryPaths = ["/popcorn-ceiling-removal/", "/service-areas/popcorn/"];
const dundasPath = "/popcorn-ceiling-removal/hamilton/dundas/";
const paths = [...cityPaths, ...directoryPaths, "/services/popcorn-ceiling-removal/", ...genericPaths, dundasPath];
const voidTags = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));

function decode(value = "") {
  const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (match, entity) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()] || match;
    const number = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return number >= 0 && number <= 0x10ffff ? String.fromCodePoint(number) : match;
  });
}

function attributes(tag) {
  const attrs = {};
  const body = tag.replace(/^<\/?[\w:-]+/, "").replace(/\/?\s*>$/, "");
  for (const match of body.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attrs[match[1].toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

// Read the rendered HTML rather than source files. Raw script/style blocks stay
// intact so JSON and Next hydration payloads cannot be mistaken for page markup.
function parseHtml(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const tokens = html.match(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<\/?[a-z][\w:-]*\b(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<]+|</gi) || [];
  for (const token of tokens) {
    if (token.startsWith("<!--")) continue;
    const end = token.match(/^<\/([\w:-]+)/);
    if (end) {
      const index = stack.findLastIndex((node) => node.tag === end[1].toLowerCase());
      if (index > 0) stack.length = index;
      continue;
    }
    const start = token.match(/^<([\w:-]+)/);
    if (!start) {
      stack.at(-1).children.push({ tag: "#text", text: decode(token), parent: stack.at(-1) });
      continue;
    }
    const tag = start[1].toLowerCase();
    const opening = token.match(/^<(?:[^<>"']|"[^"]*"|'[^']*')+>/)?.[0] || token;
    const node = { tag, attrs: attributes(opening), children: [], parent: stack.at(-1) };
    stack.at(-1).children.push(node);
    if (tag === "script" || tag === "style") {
      node.raw = token.slice(opening.length, token.lastIndexOf("</"));
    } else if (!voidTags.has(tag) && !/\/\s*>$/.test(token)) {
      stack.push(node);
    }
  }
  return root;
}

function descendants(node) {
  return [node, ...(node.children || []).flatMap(descendants)];
}
function textContent(node) {
  return descendants(node).filter((child) => child.tag === "#text").map((child) => child.text).join("").replace(/\s+/g, " ").trim();
}
function normalizedPath(url) {
  return new URL(url, canonicalOrigin).pathname.replace(/\/?$/, "/");
}
function linkedPaths(node) {
  return new Set(descendants(node).filter((child) => child.tag === "a" && child.attrs.href).map((child) => normalizedPath(child.attrs.href)));
}
function assertCityLinks(node, label) {
  const links = linkedPaths(node);
  for (const cityPath of cityPaths) assert.ok(links.has(cityPath), `${label} lacks ${cityPath}`);
}
function objects(value) {
  if (!value || typeof value !== "object") return [];
  return [value, ...Object.values(value).flatMap(objects)];
}
function isSnippetExcluded(node) {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (["span", "div", "section"].includes(ancestor.tag) && Object.hasOwn(ancestor.attrs, "data-nosnippet")) return true;
  }
  return false;
}
function assertAddressExcluded(scope, label) {
  const addressText = descendants(scope).filter((node) => node.tag === "#text" && /37\s+Dalegrove|6855\s+Glen\s+Erin/i.test(node.text));
  assert.ok(addressText.length > 0, `${label}: expected service address text`);
  for (const node of addressText) assert.ok(isSnippetExcluded(node), `${label}: address is eligible for search snippets: ${node.text.trim()}`);
}

async function inspect(path) {
  const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
  const html = await response.text();
  assert.ok(!html.includes("epfproservices.ca"), `${path}: stale .ca URL in rendered HTML`);
  const root = parseHtml(html);
  const nodes = descendants(root);
  const headings = nodes.filter((node) => node.tag === "h1");
  assert.equal(headings.length, 1, `${path}: expected one H1`);
  assert.ok(textContent(headings[0]).length > 10, `${path}: empty or incomplete H1`);
  const titles = nodes.filter((node) => node.tag === "title");
  assert.equal(titles.length, 1, `${path}: expected one title`);
  const title = textContent(titles[0]);
  assert.ok(title.length > 10, `${path}: empty or incomplete title`);
  const descriptions = nodes.filter((node) => node.tag === "meta" && node.attrs.name === "description");
  assert.equal(descriptions.length, 1, `${path}: expected one meta description`);
  const description = descriptions[0].attrs.content || "";
  assert.ok(description.length > 40, `${path}: empty or incomplete meta description`);
  const canonicals = nodes.filter((node) => node.tag === "link" && node.attrs.rel === "canonical");
  assert.equal(canonicals.length, 1, `${path}: expected one canonical`);
  const canonical = new URL(canonicals[0].attrs.href, base);
  assert.equal(canonical.origin, canonicalOrigin, `${path}: wrong canonical domain`);
  assert.equal(normalizedPath(canonical.href), path, `${path}: canonical is not self-referencing`);

  if (path.startsWith("/service-areas/")) {
    const headerRobots = response.headers.get("x-robots-tag") || "";
    assert.ok(/\bnoindex\b/i.test(headerRobots) && /\bfollow\b/i.test(headerRobots), `${path}: expected existing noindex, follow response header (${headerRobots})`);
  } else {
    const robots = [response.headers.get("x-robots-tag") || "", ...nodes.filter((node) => node.tag === "meta" && ["robots", "googlebot"].includes(node.attrs.name)).map((node) => node.attrs.content || "")].join(",");
    assert.ok(!/\b(?:noindex|none)\b/i.test(robots), `${path}: page is not indexable (${robots})`);
  }

  const schemas = nodes.filter((node) => node.tag === "script" && node.attrs.type === "application/ld+json");
  assert.ok(schemas.length > 0, `${path}: missing structured data`);
  const schemaNodes = schemas.flatMap((node, index) => {
    try { return objects(JSON.parse(node.raw)); }
    catch (error) { throw new Error(`${path}: invalid JSON-LD block ${index + 1}: ${error.message}`); }
  });
  if (genericPaths.includes(path) || /\/(?:grimsby|st-catharines)\/$/.test(path)) {
    const services = schemaNodes.filter((node) => node["@type"] === "Service" && node.provider?.["@id"] === `${canonicalOrigin}/#org`);
    assert.ok(services.length > 0, `${path}: service must reference EPF #org`);
    assert.ok(schemaNodes.some((node) => node["@id"] === `${canonicalOrigin}/#org` && node.name === "EPF Pro Services"), `${path}: missing referenced EPF organization`);
  }
  const header = nodes.find((node) => node.tag === "header" && /\bepf-site-header\b/.test(node.attrs.class || ""));
  assert.ok(header, `${path}: missing site header`);
  assertCityLinks(header, `${path} header`);
  if (directoryPaths.includes(path)) {
    const main = nodes.find((node) => node.tag === "main");
    assert.ok(main, `${path}: missing main content`);
    assertCityLinks(main, `${path} directory`);
  }
  const footer = nodes.find((node) => node.tag === "footer");
  assert.ok(footer, `${path}: missing footer`);
  assertAddressExcluded(footer, `${path} footer`);
  if (path === dundasPath || path === "/popcorn-ceiling-removal/hamilton/") {
    const main = nodes.find((node) => node.tag === "main");
    assert.ok(main, `${path}: missing main content`);
    assertAddressExcluded(main, `${path} service address`);
  }
  return { path, title, description, schemas: schemas.length };
}

async function inspectSitemaps() {
  const pending = ["/sitemap.xml"];
  const visited = new Set();
  const listed = new Set();
  while (pending.length) {
    const path = pending.shift();
    if (visited.has(path)) continue;
    assert.ok(visited.size < 10, "Sitemap index unexpectedly references more than 10 files");
    visited.add(path);
    const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(30000) });
    assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
    const xml = await response.text();
    assert.ok(/<(?:sitemapindex|urlset)\b/.test(xml), `${path}: not a sitemap document`);
    const isIndex = /<sitemapindex\b/.test(xml);
    const locations = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => new URL(decode(match[1])));
    assert.ok(locations.length > 0, `${path}: empty sitemap`);
    for (const location of locations) {
      assert.equal(location.origin, canonicalOrigin, `${path}: wrong sitemap URL origin (${location.href})`);
      if (isIndex) {
        pending.push(location.pathname);
      } else {
        assert.ok(!/^\/(?:popcorn-removal|service-areas)(?:\/|$)/.test(location.pathname), `${path}: redirected or noindexed URL listed (${location.href})`);
        listed.add(normalizedPath(location.href));
      }
    }
  }
  for (const cityPath of cityPaths) assert.ok(listed.has(cityPath), `Sitemap missing ${cityPath}`);
  return visited.size;
}

async function main() {
  const results = [];
  // Keep requests bounded so the same script can safely check production.
  for (let index = 0; index < paths.length; index += 3) {
    const batch = await Promise.allSettled(paths.slice(index, index + 3).map(inspect));
    results.push(...batch);
  }
  const errors = results.filter((result) => result.status === "rejected").map((result) => result.reason.message);
  let sitemapCount = 0;
  try { sitemapCount = await inspectSitemaps(); }
  catch (error) { errors.push(error.message); }
  for (const field of ["title", "description"]) {
    const seen = new Map();
    for (const result of results) {
      if (result.status !== "fulfilled") continue;
      const row = result.value;
      if (seen.has(row[field])) errors.push(`Duplicate ${field}: ${seen.get(row[field])} and ${row.path}`);
      seen.set(row[field], row.path);
    }
  }
  if (errors.length) {
    for (const error of errors) console.error(`FAIL ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`PASS ${paths.length} rendered pages: 10 cities, 2 directories, service hub, 5 neighbourhood templates and Dundas.`);
  console.log("Verified HTTP, one H1, unique metadata, .com canonicals, indexability, JSON-LD, EPF provider identity, all-city links and address snippet exclusions.");
  console.log(`PASS ${sitemapCount} sitemap files: all 10 city pages included; redirect aliases and noindex directories excluded.`);
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
