import type { Metadata } from "next";
import "./globals.css";
import ChatWidget from "./components/ChatWidget";
import { CONTACT_EMAIL } from "@/app/lib/constants";

const siteTitle = "Chinthana Wimalasuriya | R&D Software Engineer";
const siteDescription =
  "R&D Software Engineer at Cadence Design Systems on the Modus DFT/ATPG team in Austin. M.S. in Electrical & Computer Engineering from Southern Illinois University Carbondale. Interested in systems software, embedded Linux, EDA, and ML systems.";

export const metadata: Metadata = {
  metadataBase: new URL("https://chinthana-w.github.io"),
  title: siteTitle,
  description: siteDescription,
  keywords: [
    "Chinthana Wimalasuriya",
    "R&D Software Engineer",
    "Cadence Design Systems",
    "Modus",
    "DFT",
    "ATPG",
    "EDA",
    "Systems Engineer",
    "Embedded Linux",
    "ML Systems",
    "Southern Illinois University",
    "University of Moratuwa",
  ],
  authors: [{ name: "Chinthana Wimalasuriya" }],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    url: "https://chinthana-w.github.io",
    siteName: "Chinthana Wimalasuriya",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode;}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Chinthana Wimalasuriya",
    url: "https://chinthana-w.github.io",
    email: CONTACT_EMAIL,
    jobTitle: "R&D Software Engineer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Austin",
      addressRegion: "TX",
      addressCountry: "US",
    },
    description: "R&D Software Engineer at Cadence Design Systems, working on DFT/ATPG software on the Modus team. M.S. in Electrical and Computer Engineering from Southern Illinois University Carbondale.",
    worksFor: {
      "@type": "Organization",
      name: "Cadence Design Systems",
    },
    workLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Austin",
        addressRegion: "TX",
        addressCountry: "US",
      },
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
    knowsAbout: ["Software Engineering","Systems Engineering","DFT","ATPG","EDA","VLSI Test","ML Tooling","React","TypeScript","Python","PyTorch","CUDA","Verilog","FPGA","AWS"]
  };

  return (
    <html lang="en">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="antialiased">
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
