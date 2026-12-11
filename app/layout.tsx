import type { Metadata, Viewport } from "next";
import "./globals.css";
import ChatWidget from "./components/ChatWidget";
import { CONTACT_EMAIL } from "@/app/lib/constants";

const siteTitle = "Chinthana Wimalasuriya | R&D Software Engineer";
const siteDescription =
  "Chinthana Wimalasuriya is an R&D Software Engineer at Cadence Design Systems in Austin, working on DFT and ATPG software for the Modus team. M.S. in Electrical and Computer Engineering, Southern Illinois University Carbondale.";

const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Chinthana Wimalasuriya, R&D Software Engineer at Cadence Design Systems in Austin",
};

export const viewport: Viewport = {
  themeColor: "#0066cc",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://chinthana-w.github.io"),
  title: {
    default: siteTitle,
    template: "%s | Chinthana Wimalasuriya",
  },
  description: siteDescription,
  applicationName: "Chinthana Wimalasuriya",
  authors: [{ name: "Chinthana Wimalasuriya", url: "https://chinthana-w.github.io/" }],
  creator: "Chinthana Wimalasuriya",
  keywords: [
    "Chinthana Wimalasuriya",
    "R&D Software Engineer",
    "Cadence Design Systems",
    "Modus",
    "DFT",
    "ATPG",
    "EDA",
    "Embedded Linux",
    "ML systems",
    "Southern Illinois University Carbondale",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    siteName: "Chinthana Wimalasuriya",
    locale: "en_US",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage.url],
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://chinthana-w.github.io/#person",
        name: "Chinthana Wimalasuriya",
        url: "https://chinthana-w.github.io/",
        email: CONTACT_EMAIL,
        jobTitle: "R&D Software Engineer",
        image: "https://chinthana-w.github.io/og.png",
        description: siteDescription,
        worksFor: {
          "@type": "Organization",
          name: "Cadence Design Systems",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Austin",
          addressRegion: "TX",
          addressCountry: "US",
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
        sameAs: [
          "https://www.linkedin.com/in/chinthanaw/",
          "https://github.com/chinthana-w",
        ],
        knowsAbout: [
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
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://chinthana-w.github.io/#website",
        url: "https://chinthana-w.github.io/",
        name: "Chinthana Wimalasuriya",
        description: siteDescription,
        inLanguage: "en",
        publisher: { "@id": "https://chinthana-w.github.io/#person" },
      },
    ],
  };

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
        <ChatWidget />
      </body>
    </html>
  );
}
