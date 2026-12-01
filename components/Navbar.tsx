"use client";

import { type MouseEvent, useEffect, useState } from "react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { Brand } from "@/components/Brand";

const links = [
  ["Home", "home"],
  ["Services", "services"],
  ["Specialties", "specialties"],
  ["About", "about"],
  ["Doctors", "doctors"],
  ["Booking", "booking"],
  ["Locations", "locations"],
  ["Contact", "contact"],
];

export function Navbar() {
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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/40 bg-white/60 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 lg:px-14">
        <Brand priority />
        <nav className="hidden items-center gap-1 text-[14px] lg:gap-2 md:flex">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`/#${id}`}
              onClick={(event) => navigateToSection(event, id)}
              className={linkClass(id)}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <PrimaryButton href="/#booking">Book Appointment</PrimaryButton>
          <SecondaryButton
            href="/booking-status"
            className="hidden min-h-9 px-3 py-2 text-[10px] tracking-wide md:inline-flex"
          >
            Track Booking
          </SecondaryButton>
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 md:hidden"
          >
            <span className="block h-0.5 w-5 bg-slate-900" />
            <span className="my-1 block h-0.5 w-5 bg-slate-900" />
            <span className="block h-0.5 w-5 bg-slate-900" />
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`/#${id}`}
              onClick={(event) => navigateToSection(event, id)}
              className={linkClass(id)}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
          <a
            href="/booking-status"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-full border border-white/60 bg-white/60 px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-md"
          >
            Track Booking
          </a>
        </nav>
      )}
    </header>
  );
}
