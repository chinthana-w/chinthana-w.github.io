import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar";
import Hero from "@/app/components/Hero";
import About from "@/app/components/About";
import Skills from "@/app/components/Skills";
import Timeline from "@/app/components/Timeline";
import Following from "@/app/components/Following";
import NotableProjects from "@/app/components/NotableProjects";
import Projects from "@/app/components/Projects";
import BlogSection from "@/app/components/BlogSection";
import Hobbies from "@/app/components/Hobbies";
import Contact from "@/app/components/Contact";
import Footer from "@/app/components/Footer";
import {
  OG_IMAGE,
  PERSON_FAMILY_NAME,
  PERSON_GIVEN_NAME,
  PERSON_NAME,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "@/lib/seo";

export const metadata: Metadata = {
  // absolute avoids the root "%s | Name" template doubling the full name.
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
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
};

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="content" className="pb-28 lg:pb-0">
        <Hero />
        <About />
        <Skills />
        <Timeline />
        <Following />
        <NotableProjects />
        <Projects />
        <BlogSection />
        <Hobbies />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
