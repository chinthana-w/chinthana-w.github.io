import React from "react";
import { GITHUB_USERNAME } from "@/app/lib/constants";

export default function About() {
  return (
    <section id="about" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-[#1d1d1f] mb-2">
          <span className="text-[#0066cc] font-mono text-xl mr-3">01.</span>
          About Me
        </h2>
        <div className="w-48 h-0.5 bg-[#d2d2d7] mb-12" />

        <div className="grid md:grid-cols-3 gap-12 items-start">
          <div className="md:col-span-2 space-y-4 text-[#1a1a1a] leading-relaxed">
            <p>
              I&apos;m Chinthana Wimalasuriya, an R&amp;D software engineer on the Modus team at Cadence Design Systems in Austin, working on DFT/ATPG software. I like owning practical problems end to end: understanding the workflow, building the software, testing the release, and debugging what breaks.
            </p>
            <p>
              Before Cadence, I did production full-stack and backend work at Cut+Dry across React, React Native, TypeScript, GraphQL, and AWS, and earlier compiler and simulator work at Wave Computing. Project work alongside that includes ML systems, CUDA/PyTorch tooling, FPGA-based systems, and circuit testing.
            </p>
            <p>
              I completed an M.S. in Electrical &amp; Computer Engineering at Southern Illinois University Carbondale in August 2026. As a research assistant, I worked on VLSI test, ATPG, and simulation-aware AI for circuit testing, and I managed the UNIX/EDA lab infrastructure. I also hold a B.Sc. (Hons) in Electronic &amp; Telecommunication Engineering from the University of Moratuwa.
            </p>
            <p>
              I co-authored{" "}
              <a
                href="https://arxiv.org/abs/2510.02707"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0066cc] underline"
              >
                A Statistical Method for Attack-Agnostic Adversarial Attack Detection with Compressive Sensing Comparison
              </a>{" "}
              with Spyros Tragoudas (arXiv:2510.02707, October 2025).
            </p>
            <p>
              I&apos;m interested in systems software, embedded Linux, EDA and DFT, and ML systems.
            </p>
            <p>Here are a few technologies I&apos;ve been working with recently:</p>
            <ul className="grid grid-cols-2 gap-2 mt-4">
              {[
                "Python / PyTorch",
                "C++ / CUDA",
                "Verilog / FPGA",
                "TypeScript / React",
                "AWS / Docker",
                "Linux / EDA Tools",
              ].map((tech) => (
                <li key={tech} className="flex items-center gap-2 text-sm">
                  <span className="text-[#0066cc]">▹</span>
                  <span className="font-mono">{tech}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center md:justify-end">
            <div className="relative group">
              <div className="w-56 h-56 rounded-xl bg-[#0066cc]/8 border-2 border-[#0066cc] flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-2">👨‍💻</div>
                  <p className="text-[#1d1d1f] font-mono text-sm">
                    @{GITHUB_USERNAME}
                  </p>
                </div>
              </div>
              <div className="absolute -inset-1 rounded-xl bg-[#0066cc]/6 -z-10 group-hover:bg-[#0066cc]/12 transition-colors duration-300" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
