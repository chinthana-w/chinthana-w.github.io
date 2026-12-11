"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/app/lib/constants";

function NavIcon({ href, size = "w-4 h-4" }: { href: string; size?: string }) {
  const cls = `${size} flex-shrink-0`;
  switch (href) {
    case "#about":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
      );
    case "#skills":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "#experience":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
        </svg>
      );
    case "#following":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 3h12a1 1 0 011 1v17l-7-3.5L5 21V4a1 1 0 011-1z" />
        </svg>
      );
    case "#projects":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="1" />
          <rect x="13" y="3" width="8" height="8" rx="1" />
          <rect x="13" y="13" width="8" height="8" rx="1" />
          <rect x="3" y="13" width="8" height="8" rx="1" />
        </svg>
      );
    case "#blog":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 4h10a4 4 0 014 4v11a1 1 0 01-1.447.894L15 18.618l-2.553 1.276A1 1 0 0111 19V4z" />
          <line x1="8" y1="8" x2="13" y2="8" />
          <line x1="8" y1="11" x2="13" y2="11" />
        </svg>
      );
    case "#contact":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      );
    default:
      return null;
  }
}

export default function Navbar() {
  const [activeSection, setActiveSection] = useState<string>("");
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  useEffect(() => {
    if (!isHomePage) return;

    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection("#" + visible[0].target.id);
        }
      },
      // Trigger when a section occupies the middle band of the viewport
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHomePage]);

  const highlightedSection = isHomePage
    ? activeSection
    : pathname.startsWith("/blog")
      ? "#blog"
      : "";
  const logoHref = isHomePage ? "#hero" : "/#hero";
  const resolveNavHref = (href: string) => (isHomePage ? href : `/${href}`);

  return (
    <>
      {/* ── Desktop: fixed top nav — transparent bar, one big pill in center ── */}
      <nav aria-label="Primary" className="fixed top-0 left-0 right-0 z-50 hidden lg:flex items-center justify-between px-8 py-5">
        {/* Logo pill */}
        <a
          href={logoHref}
          className="relative overflow-hidden flex items-center px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-2xl border border-white/40 shadow-[0_4px_20px_rgba(0,0,0,0.10),inset_0_1px_0_rgba(255,255,255,0.8)] text-[#0066cc] font-bold font-mono tracking-tight hover:bg-white/55 transition-all duration-200"
        >
          <span className="absolute inset-0 rounded-full bg-gradient-to-b from-white/25 to-transparent pointer-events-none" aria-hidden="true" />
          <span className="relative">chinthana-w</span>
        </a>

        {/* ONE big outer glass pill — active item gets its own inner pill */}
        <div className="relative flex items-center px-1.5 py-1.5 rounded-full bg-white/30 backdrop-blur-2xl border border-white/35 shadow-[0_8px_32px_rgba(0,0,0,0.10),inset_0_1px_0_rgba(255,255,255,0.65)]">
          <span className="absolute inset-0 rounded-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" aria-hidden="true" />
          {NAV_LINKS.map((link) => {
            const isActive = highlightedSection === link.href;
            return (
              <a
                key={link.href}
                href={resolveNavHref(link.href)}
                className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-300 select-none ${
                  isActive ? "text-[#1d1d1f]" : "text-[#555] hover:text-[#1d1d1f]"
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-0 rounded-full bg-white/70 border border-white/55 shadow-[0_2px_10px_rgba(0,0,0,0.09)]"
                    aria-hidden="true"
                  />
                )}
                <NavIcon href={link.href} size="w-3.5 h-3.5" />
                <span className="relative">{link.label}</span>
              </a>
            );
          })}
        </div>

        {/* GitHub pill */}
        <a
          href="https://github.com/chinthana-w"
          target="_blank"
          rel="noopener noreferrer"
          className="relative overflow-hidden text-sm px-4 py-2 rounded-full bg-white/40 backdrop-blur-2xl border border-white/40 shadow-[0_4px_20px_rgba(0,0,0,0.10),inset_0_1px_0_rgba(255,255,255,0.8)] text-[#0066cc] hover:bg-white/55 hover:text-[#1d1d1f] transition-all duration-200 font-semibold"
        >
          <span className="absolute inset-0 rounded-full bg-gradient-to-b from-white/25 to-transparent pointer-events-none" aria-hidden="true" />
          <span className="relative">GitHub</span>
        </a>
      </nav>

      {/* ── Mobile: fixed bottom nav — one big pill, active inner pill ── */}
      <nav aria-label="Primary" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 lg:hidden">
        <div className="relative flex items-center px-1.5 py-1.5 rounded-full bg-white/30 backdrop-blur-2xl border border-white/35 shadow-[0_8px_32px_rgba(0,0,0,0.10),inset_0_1px_0_rgba(255,255,255,0.65)]">
          <span className="absolute inset-0 rounded-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" aria-hidden="true" />
          {NAV_LINKS.map((link) => {
            const isActive = highlightedSection === link.href;
            return (
              <a
                key={link.href}
                href={resolveNavHref(link.href)}
                aria-label={link.label}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-11 min-w-11 rounded-full font-semibold transition-all duration-300 select-none ${
                  isActive ? "text-[#1d1d1f]" : "text-[#555]"
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-0 rounded-full bg-white/70 border border-white/55 shadow-[0_2px_10px_rgba(0,0,0,0.09)]"
                    aria-hidden="true"
                  />
                )}
                <NavIcon href={link.href} size="w-[1.15rem] h-[1.15rem]" />
                <span className="sr-only">{link.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
