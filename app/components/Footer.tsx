import { GITHUB_USERNAME } from "@/app/lib/constants";
import { PERSON_EMPLOYER, PERSON_NAME } from "@/lib/seo";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="py-8 px-6 border-t border-[#d2d2d7]">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-[#6e6e73] text-sm font-mono text-center sm:text-left">
          <span className="text-[#1d1d1f] font-semibold">{PERSON_NAME}</span>
          {" · "}
          {PERSON_EMPLOYER}
          {" · "}
          Austin, TX
          <br className="sm:hidden" />
          <span className="hidden sm:inline">{" · "}</span>
          Designed &amp; built by{" "}
          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0066cc] underline"
          >
            {GITHUB_USERNAME}
          </a>
        </p>
        <p className="text-[#6e6e73] text-sm font-mono">
          <a href="/resume.pdf" className="text-[#0066cc] underline">
            Resume (PDF)
          </a>
          {" · "}© {year} · Built with{" "}
          <a
            href="https://nextjs.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0066cc] underline"
          >
            Next.js
          </a>{" "}
          &amp;{" "}
          <a
            href="https://tailwindcss.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0066cc] underline"
          >
            Tailwind CSS
          </a>
        </p>
      </div>
    </footer>
  );
}
