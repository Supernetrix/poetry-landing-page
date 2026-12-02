"use client";

import { useEffect, useState, useRef } from "react";
import { useMobile } from "../hooks/useMobile";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { label: "HOME", href: "/" },
  { label: "OUR STORY", href: "/ourstory" },
  { label: "PROJECTS", href: "/projects" },
  { label: "SERVICES", href: "/services" },
  { label: "CERTIFICATIONS", href: "/certifications" },
  { label: "ECO HOMES", href: "/ecohomes" },
  { label: "CAREERS", href: "/careers" },
  { label: "SOCIAL", href: "/social" },
] as const;

export default function SiteHeader() {
  const pathname = usePathname();
  const isMobile = useMobile(768);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (menuOpen) return;

      if (currentScrollY < 50) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY.current + 5) {
        // Scrolling down (added a 5px threshold to prevent jitter)
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY.current - 5) {
        // Scrolling up
        setIsVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Initialize
    lastScrollY.current = window.scrollY;
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  if (pathname === "/studio" || pathname.startsWith("/studio/") ||
    pathname.startsWith("/ecohomes/")) return null;

  return (
    <header className={`black-hero__header${!isVisible ? " black-hero__header--hidden" : ""}`}>
      {!isMobile ? (
        <nav className="black-hero__nav" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="black-hero__nav-link">
              {link.label}
            </a>
          ))}
        </nav>
      ) : (
        <>
          <button
            type="button"
            className="black-hero__menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <nav className={`black-hero__drawer${menuOpen ? " is-open" : ""}`} aria-label="Primary">
            {NAV_LINKS.map((link, index) => (
              <a
                key={link.label}
                href={link.href}
                className="black-hero__drawer-link"
                style={{ animationDelay: `${0.05 + index * 0.04}s` }}
                onClick={closeMenu}
              >
                {link.label}
              </a>
            ))}
          </nav>
          {menuOpen && (
            <button
              type="button"
              className="black-hero__drawer-backdrop"
              aria-label="Close menu"
              onClick={closeMenu}
            />
          )}
        </>
      )}
    </header>
  );
}
