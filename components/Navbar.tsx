"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PrimaryButton } from "@/components/ui/Buttons";

const links = [
  ["Services", "services"],
  ["Specialties", "specialties"],
  ["Doctors", "doctors"],
  ["Locations", "locations"],
  ["About", "about"],
  ["Contact", "contact"],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = links
      .map(([, id]) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const updateActive = () => {
      const current = sections
        .filter((section) => section.getBoundingClientRect().top <= 120)
        .sort((a, b) => a.offsetTop - b.offsetTop)
        .at(-1);
      if (current)
        setActive((previous) =>
          previous === current.id ? previous : current.id,
        );
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, []);

  const linkClass = (id: string) =>
    `block py-2 text-sm transition-colors md:border-b-2 md:py-1 ${
      active === id
        ? "border-[var(--theme-primary)] font-semibold text-[var(--theme-primary)]"
        : "border-transparent font-medium text-slate-700 hover:text-[var(--theme-text)]"
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/40 bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 lg:px-14">
        <a
          href="#hero"
          aria-label="Suvida Medix home"
          className="group flex items-center"
        >
          <Image
            src="/images/logo.png"
            alt="Suvida Medix logo"
            width={220}
            height={80}
            className="h-10 w-auto object-contain sm:h-12"
            priority
          />
        </a>
        <nav className="hidden items-center gap-6 text-[14px] lg:gap-8 md:flex">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className={linkClass(id)}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <PrimaryButton href="#booking">Book Appointment</PrimaryButton>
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
              onClick={() => setOpen(false)}
              key={id}
              href={`#${id}`}
              className={linkClass(id)}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
