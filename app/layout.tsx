import type { Metadata, Viewport } from "next";
import "./globals.css";
import ChatWidget from "@/app/components/ChatWidget";
import { SITE_URL } from "@/lib/site";
import {
  OG_IMAGE,
  PERSON_FAMILY_NAME,
  PERSON_GIVEN_NAME,
  PERSON_NAME,
  SITE_DESCRIPTION,
  SITE_TITLE,
  buildPersonJsonLd,
} from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#0066cc",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${PERSON_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: PERSON_NAME,
  authors: [{ name: PERSON_NAME, url: `${SITE_URL}/` }],
  creator: PERSON_NAME,
  keywords: [
    PERSON_NAME,
    "R&D Software Engineer",
    "Cadence Design Systems",
    "Modus",
    "DFT",
    "ATPG",
    "EDA",
    "Austin TX",
    "Embedded Linux",
    "ML systems",
    "Southern Illinois University Carbondale",
    "University of Moratuwa",
    "Cut+Dry",
    "Wave Computing",
    "arXiv:2510.02707",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "profile",
    url: "/",
    siteName: PERSON_NAME,
    locale: "en_US",
    firstName: PERSON_GIVEN_NAME,
    lastName: PERSON_FAMILY_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode;}>) {
  const jsonLd = buildPersonJsonLd();

  return (
    <html lang="en">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:bg-white focus:text-[#1d1d1f] focus:px-4 focus:py-2 focus:rounded-full focus:shadow-md"
        >
          Skip to content
        </a>
        {children}
        {process.env.NEXT_PUBLIC_CHAT_ENABLED === "true" ? <ChatWidget /> : null}
      </body>
    </html>
  );
}
