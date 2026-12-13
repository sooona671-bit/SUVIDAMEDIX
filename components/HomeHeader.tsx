"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { TopInfoBar } from "@/components/ContactDetails";
import type { ClinicSettings } from "@/lib/content";

export function HomeHeader({ clinic }: { clinic?: ClinicSettings | null }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    let scrolledState = false;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scrollY = window.scrollY;
        if (!scrolledState && scrollY > 16) scrolledState = true;
        else if (scrolledState && scrollY < 4) scrolledState = false;
        setScrolled(scrolledState);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        className={`home-header-shell fixed inset-x-0 top-0 z-50 ${
          scrolled ? "is-scrolled" : ""
        }`}
      >
        <TopInfoBar clinic={clinic} />
        <Navbar
          overHero
          fixedInShell
          scrolled={scrolled}
          clinic={clinic}
        />
      </div>
      <div className="home-header-spacer" aria-hidden="true" />
    </>
  );
}
