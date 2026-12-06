"use client";

import { type MouseEvent, useEffect, useState } from "react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { Brand } from "@/components/Brand";

const links = [
  ["Home", "home"],
  ["Services", "services"],
  ["Specialties", "specialties"],
  ["Doctors", "doctors"],
  ["About", "about"],
  ["Contact", "contact"],
];

export function Navbar({
  overHero = false,
  fixedInShell = false,
  compactOverride,
}: {
  overHero?: boolean;
  fixedInShell?: boolean;
  compactOverride?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [internalCompact, setInternalCompact] = useState(false);
  const compact = compactOverride ?? internalCompact;

  useEffect(() => {
    const updateCompact = () => setInternalCompact(window.scrollY > 24);
    if (compactOverride === undefined) {
      updateCompact();
      window.addEventListener("scroll", updateCompact, { passive: true });
    }
    let attempts = 0;
    let frame = 0;
    const scrollToHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const section = document.getElementById(id);
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (attempts++ < 120) frame = window.requestAnimationFrame(scrollToHash);
    };
    frame = window.requestAnimationFrame(scrollToHash);
    const sections = links
      .map(([, id]) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.target.getBoundingClientRect().top -
              b.target.getBoundingClientRect().top,
          )[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-104px 0px -70% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => {
      if (compactOverride === undefined)
        window.removeEventListener("scroll", updateCompact);
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [compactOverride]);

  const navigateToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    setOpen(false);
    if (
      window.location.pathname !== "/" ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    window.history.pushState(null, "", `/#${id}`);
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const linkClass = (id: string) =>
    `block rounded-full border border-transparent px-[14px] py-2 text-[14.5px] font-medium transition-colors ${
      active === id
        ? "border-white/50 bg-white/70 text-[var(--theme-primary)] shadow-sm backdrop-blur-md"
        : "font-medium text-slate-700 hover:border-white/40 hover:bg-white/40 hover:text-[var(--theme-text)]"
    }`;

  return (
    <header
      className={`site-header ${
        fixedInShell ? "site-header-in-shell" : "sticky top-0"
      } z-50 border-b border-slate-200/70 bg-white/[0.72] shadow-[0_3px_14px_rgba(15,23,42,0.06)] backdrop-blur-xl ${
        compact ? "is-compact" : ""
      } ${
        overHero && !fixedInShell ? "site-header-over-hero" : ""
      }`}
    >
      <div className="site-header-inner mx-auto flex h-14 w-full max-w-[1600px] items-center px-[clamp(16px,4vw,64px)] min-[1024px]:h-16">
        <Brand
          priority
          className="shrink-0"
          imageClassName="h-9 w-9"
          wordmarkClassName="max-[479px]:hidden"
        />
        <nav className="site-nav-links ml-3 hidden shrink-0 items-center gap-0.5 min-[1100px]:ml-4 min-[1100px]:flex">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`/#${id}`}
              onClick={(event) => navigateToSection(event, id)}
              className={`${linkClass(id)} whitespace-nowrap`}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 min-[1280px]:ml-4 min-[1280px]:gap-2">
          <PrimaryButton
            href="/#booking"
            className="site-book-button min-h-10 shrink-0 whitespace-nowrap px-5 text-[13.5px] tracking-wide"
          >
            <span className="max-[479px]:hidden">BOOK APPOINTMENT</span>
            <span className="min-[480px]:hidden">BOOK</span>
          </PrimaryButton>
          <SecondaryButton
            href="/booking-status"
            className="site-track-button hidden min-h-9 shrink-0 whitespace-nowrap border-transparent bg-transparent px-3 py-2 text-[11px] tracking-wide text-slate-600 shadow-none hover:border-slate-200 hover:bg-white/50 min-[1280px]:inline-flex"
          >
            TRACK BOOKING
          </SecondaryButton>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="site-menu-button shrink-0 rounded-lg p-2 min-[1100px]:hidden"
          >
            <span className="block h-0.5 w-5 bg-slate-900" />
            <span className="my-1 block h-0.5 w-5 bg-slate-900" />
            <span className="block h-0.5 w-5 bg-slate-900" />
          </button>
        </div>
      </div>
      {open && (
        <div
          className={`fixed inset-0 z-40 min-[1100px]:hidden ${
            compact ? "top-14 min-[1024px]:top-14" : "top-14 min-[1024px]:top-16"
          }`}
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-950/20 backdrop-blur-sm"
          />
          <nav
            className={`navbar-drawer absolute right-0 top-0 flex w-[min(88vw,24rem)] flex-col gap-1 overflow-y-auto border-l border-white/70 bg-white/85 p-5 shadow-2xl backdrop-blur-2xl ${
              compact
                ? "h-[calc(100dvh-56px)]"
                : "h-[calc(100dvh-56px)] min-[1024px]:h-[calc(100dvh-64px)]"
            }`}
          >
            {links.map(([label, id]) => (
              <a
                key={id}
                href={`/#${id}`}
                onClick={(event) => navigateToSection(event, id)}
                className={`${linkClass(id)} whitespace-nowrap`}
                aria-current={active === id ? "location" : undefined}
              >
                {label}
              </a>
            ))}
            <a
              href="/#booking"
              onClick={(event) => navigateToSection(event, "booking")}
              className={`${linkClass("booking")} whitespace-nowrap`}
            >
              Booking
            </a>
            <a
              href="/#locations"
              onClick={(event) => navigateToSection(event, "locations")}
              className={`${linkClass("locations")} whitespace-nowrap`}
            >
              Locations
            </a>
            <a
              href="/booking-status"
              onClick={() => setOpen(false)}
              className="mt-1 whitespace-nowrap rounded-full border border-white/60 bg-white/60 px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-md"
            >
              Track Booking
            </a>
            <PrimaryButton
              href="/#booking"
              onClick={() => setOpen(false)}
              className="mt-3 w-full shrink-0 whitespace-nowrap"
            >
              BOOK APPOINTMENT
            </PrimaryButton>
          </nav>
        </div>
      )}
    </header>
  );
}
