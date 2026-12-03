import type { MetadataRoute } from "next";
import { DOCS_FLAT } from "@/lib/docs-nav";
import { PRIMITIVE_SLUGS } from "@/lib/primitives-data";

const baseUrl = "https://www.stacklyui.in";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = new Set([
    "/",
    "/components",
    ...DOCS_FLAT.map((link) => link.href),
    ...PRIMITIVE_SLUGS.map((slug) => `/docs/components/${slug}`),
  ]);

  return Array.from(routes, (route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
