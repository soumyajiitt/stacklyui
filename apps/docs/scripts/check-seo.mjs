import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../out/", import.meta.url));
const sitemap = fs.readFileSync(path.join(out, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert(urls.length > 50, "Expected the exported component catalog in the sitemap");

function tagAttribute(html, tagName, selector, attribute) {
  for (const [tag] of html.matchAll(new RegExp(`<${tagName}\\b[^>]*>`, "g"))) {
    if (!tag.includes(selector)) continue;
    return tag.match(new RegExp(`\\b${attribute}="([^"]*)"`))?.[1];
  }
}

const titles = new Set();
for (const url of urls) {
  const route = new URL(url).pathname;
  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  const html = fs.readFileSync(path.join(out, file), "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];

  assert.equal(new URL(tagAttribute(html, "link", 'rel="canonical"', "href")).href, url, route);
  assert.equal(new URL(tagAttribute(html, "meta", 'property="og:url"', "content")).href, url, route);
  assert(title && !titles.has(title), `Missing or duplicate title: ${route}`);
  titles.add(title);
  assert(tagAttribute(html, "meta", 'name="description"', "content"), route);
  if (route.startsWith("/docs/components/")) {
    assert(title.includes("React"), `Component title missing React: ${route}`);
    assert.equal(tagAttribute(html, "meta", 'property="og:title"', "content"), title, route);
  }
  assert(!/YOUR_(GITHUB|HANDLE|PAGE)/.test(html), `Placeholder profile: ${route}`);
}

console.log(`Verified unique canonical URLs, social URLs, titles and descriptions for ${urls.length} exported pages.`);
