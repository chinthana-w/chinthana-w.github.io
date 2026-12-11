import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/app/lib/blog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-11");
  const pages: MetadataRoute.Sitemap = [
    {
      url: "https://chinthana-w.github.io/",
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://chinthana-w.github.io/blog/",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://chinthana-w.github.io/resume.pdf",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  for (const post of BLOG_POSTS) {
    pages.push({
      url: `https://chinthana-w.github.io/blog/${post.slug}/`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }

  return pages;
}
