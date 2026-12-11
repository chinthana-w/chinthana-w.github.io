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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Chinthana Wimalasuriya, R&D Software Engineer at Cadence Design Systems in Austin",
      },
    ],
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
