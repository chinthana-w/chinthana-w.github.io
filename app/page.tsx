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

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="pb-28 lg:pb-0">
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
