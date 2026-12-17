import { describe, expect, it } from "vitest";
import {
  ARXIV_PAPER,
  PERSON_NAME,
  PERSON_SAME_AS,
  SITE_TITLE,
  buildBlogArticleJsonLd,
  buildPersonJsonLd,
} from "@/lib/seo";

describe("seo identity helpers", () => {
  it("keeps the full name prominent in the default title", () => {
    expect(SITE_TITLE.startsWith(PERSON_NAME)).toBe(true);
    expect(SITE_TITLE).toContain("Cadence");
    expect(SITE_TITLE).toContain("Austin");
  });

  it("links public profiles and the arXiv paper in sameAs", () => {
    expect(PERSON_SAME_AS).toContain("https://github.com/chinthana-w");
    expect(PERSON_SAME_AS).toContain("https://www.linkedin.com/in/chinthanaw/");
    expect(PERSON_SAME_AS).toContain(ARXIV_PAPER.url);
  });

  it("emits Person, ProfilePage, and ScholarlyArticle graph nodes", () => {
    const graph = buildPersonJsonLd()["@graph"] as Array<{ "@type": string | string[]; name?: string }>;
    const types = graph.flatMap((node) =>
      Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]],
    );
    expect(types).toContain("Person");
    expect(types).toContain("ProfilePage");
    expect(types).toContain("ScholarlyArticle");
    expect(types).toContain("WebSite");
    expect(graph.some((node) => node.name === PERSON_NAME)).toBe(true);
  });

  it("builds BlogPosting JSON-LD attributed to the person", () => {
    const jsonLd = buildBlogArticleJsonLd({
      url: "https://chinthana-w.github.io/blog/example/",
      title: "Example",
      description: "Example description",
      datePublished: "2026-05",
    });
    expect(jsonLd["@type"]).toBe("BlogPosting");
    expect(jsonLd.author).toMatchObject({ name: PERSON_NAME });
  });
});
