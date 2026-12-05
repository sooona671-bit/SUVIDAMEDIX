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

export function Navbar({ overHero = false }: { overHero?: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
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
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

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
    `block rounded-full border border-transparent px-3 py-2 text-sm transition-colors ${
      active === id
        ? "border-white/40 bg-white/55 font-semibold text-[var(--theme-primary)] shadow-sm backdrop-blur-md"
        : "font-medium text-slate-700 hover:border-white/40 hover:bg-white/40 hover:text-[var(--theme-text)]"
    }`;

  return (
    <header
      className={`site-header sticky top-0 z-50 border-b border-slate-200/70 bg-white/70 shadow-sm backdrop-blur-xl ${
        overHero ? "site-header-over-hero" : ""
      }`}
    >
      <div className="site-header-inner mx-auto flex h-[60px] w-full max-w-[1600px] items-center px-[clamp(16px,4vw,64px)] min-[1024px]:h-[72px]">
        <Brand
          priority
          className="shrink-0"
          imageClassName="h-9 w-9 sm:h-11 sm:w-11"
          wordmarkClassName="max-[479px]:hidden"
        />
        <nav className="site-nav-links ml-6 hidden shrink-0 items-center gap-1 text-[15px] min-[1280px]:flex min-[1440px]:gap-1.5 min-[1440px]:text-sm">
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
            className="min-h-10 shrink-0 whitespace-nowrap px-3 text-[10px] sm:px-4 min-[480px]:text-xs min-[480px]:tracking-wide"
          >
            <span className="max-[479px]:hidden">BOOK APPOINTMENT</span>
            <span className="min-[480px]:hidden">BOOK</span>
          </PrimaryButton>
          <SecondaryButton
            href="/booking-status"
            className="hidden min-h-10 shrink-0 whitespace-nowrap px-3 py-2 text-[10px] tracking-wide min-[1440px]:inline-flex"
          >
            TRACK BOOKING
          </SecondaryButton>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="shrink-0 rounded-lg p-2 min-[1440px]:hidden"
          >
            <span className="block h-0.5 w-5 bg-slate-900" />
            <span className="my-1 block h-0.5 w-5 bg-slate-900" />
            <span className="block h-0.5 w-5 bg-slate-900" />
          </button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 top-[60px] z-40 min-[1440px]:hidden min-[1024px]:top-[72px]">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-950/20 backdrop-blur-sm"
          />
          <nav className="navbar-drawer absolute right-0 top-0 flex h-[calc(100dvh-60px)] w-[min(88vw,24rem)] flex-col gap-1 overflow-y-auto border-l border-white/70 bg-white/85 p-5 shadow-2xl backdrop-blur-2xl min-[1024px]:h-[calc(100dvh-72px)]">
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
