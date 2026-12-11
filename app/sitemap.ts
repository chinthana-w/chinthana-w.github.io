import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/app/lib/blog";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-11");
  const pages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resume.pdf`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  for (const post of BLOG_POSTS) {
    pages.push({
      url: `${SITE_URL}/blog/${post.slug}/`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }

  return pages;
}
