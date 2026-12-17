import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/app/lib/constants";
import { SITE_URL } from "@/lib/site";

/** Shared identity strings for metadata and JSON-LD. Facts only from the site/repo. */
export const PERSON_NAME = "Chinthana Wimalasuriya";
export const PERSON_GIVEN_NAME = "Chinthana";
export const PERSON_FAMILY_NAME = "Wimalasuriya";
export const PERSON_JOB_TITLE = "R&D Software Engineer";
export const PERSON_EMPLOYER = "Cadence Design Systems";
export const PERSON_LOCALITY = "Austin";
export const PERSON_REGION = "TX";
export const PERSON_COUNTRY = "US";

export const ARXIV_PAPER = {
  id: "2510.02707",
  url: "https://arxiv.org/abs/2510.02707",
  title:
    "A Statistical Method for Attack-Agnostic Adversarial Attack Detection with Compressive Sensing Comparison",
  datePublished: "2025-10",
  coAuthor: "Spyros Tragoudas",
} as const;

/** Distinctive SERP title: full name + role + employer + location. */
export const SITE_TITLE = `${PERSON_NAME} | ${PERSON_JOB_TITLE} at ${PERSON_EMPLOYER} · Austin`;

export const SITE_DESCRIPTION =
  `${PERSON_NAME} is an ${PERSON_JOB_TITLE} at ${PERSON_EMPLOYER} in Austin, TX, ` +
  "working on DFT and ATPG software for the Modus team. " +
  "M.S. in Electrical and Computer Engineering, Southern Illinois University Carbondale. " +
  "Also known for VLSI test research, Cut+Dry (Track+), and Wave Computing tooling.";

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${PERSON_NAME}, ${PERSON_JOB_TITLE} at ${PERSON_EMPLOYER} in Austin`,
} as const;

export const PERSON_SAME_AS = [
  ...SOCIAL_LINKS.filter((link) => link.icon !== "email").map((link) => link.href),
  ARXIV_PAPER.url,
] as const;

export const PERSON_KNOWS_ABOUT = [
  "Software Engineering",
  "Systems Engineering",
  "DFT",
  "ATPG",
  "EDA",
  "VLSI Test",
  "Linux",
  "ML Tooling",
  "React",
  "TypeScript",
  "Python",
  "PyTorch",
  "CUDA",
  "Verilog",
  "FPGA",
  "AWS",
] as const;

const personId = `${SITE_URL}/#person`;
const websiteId = `${SITE_URL}/#website`;
const webpageId = `${SITE_URL}/#webpage`;
const articleId = `${SITE_URL}/#publication-${ARXIV_PAPER.id}`;

export function buildPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: PERSON_NAME,
        givenName: PERSON_GIVEN_NAME,
        familyName: PERSON_FAMILY_NAME,
        url: `${SITE_URL}/`,
        email: CONTACT_EMAIL,
        jobTitle: PERSON_JOB_TITLE,
        image: `${SITE_URL}${OG_IMAGE.url}`,
        description: SITE_DESCRIPTION,
        worksFor: {
          "@type": "Organization",
          name: PERSON_EMPLOYER,
          url: "https://www.cadence.com",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: PERSON_LOCALITY,
          addressRegion: PERSON_REGION,
          addressCountry: PERSON_COUNTRY,
        },
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Southern Illinois University Carbondale",
          },
          {
            "@type": "CollegeOrUniversity",
            name: "University of Moratuwa",
          },
        ],
        sameAs: [...PERSON_SAME_AS],
        knowsAbout: [...PERSON_KNOWS_ABOUT],
      },
      {
        "@type": "ScholarlyArticle",
        "@id": articleId,
        name: ARXIV_PAPER.title,
        url: ARXIV_PAPER.url,
        datePublished: ARXIV_PAPER.datePublished,
        identifier: `arXiv:${ARXIV_PAPER.id}`,
        author: [
          { "@id": personId },
          { "@type": "Person", name: ARXIV_PAPER.coAuthor },
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${SITE_URL}/`,
        name: PERSON_NAME,
        alternateName: "chinthana-w.github.io",
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": personId },
        about: { "@id": personId },
      },
      {
        "@type": ["ProfilePage", "WebPage"],
        "@id": webpageId,
        url: `${SITE_URL}/`,
        name: SITE_TITLE,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        about: { "@id": personId },
        mainEntity: { "@id": personId },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${SITE_URL}${OG_IMAGE.url}`,
        },
      },
    ],
  };
}

export function buildBlogArticleJsonLd(input: {
  url: string;
  title: string;
  description: string;
  datePublished: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    datePublished: input.datePublished,
    url: input.url,
    author: {
      "@type": "Person",
      "@id": personId,
      name: PERSON_NAME,
      url: `${SITE_URL}/`,
    },
    publisher: {
      "@type": "Person",
      "@id": personId,
      name: PERSON_NAME,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": input.url,
    },
    image: `${SITE_URL}${OG_IMAGE.url}`,
  };
}
