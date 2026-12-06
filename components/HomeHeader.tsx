"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { TopInfoBar } from "@/components/ContactDetails";
import type { ClinicSettings } from "@/lib/content";

export function HomeHeader({ clinic }: { clinic?: ClinicSettings | null }) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let frame = 0;
    let compactState = false;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scrollY = window.scrollY;
        if (!compactState && scrollY > 40) compactState = true;
        else if (compactState && scrollY < 10) compactState = false;
        setCompact(compactState);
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
          compact ? "is-compact" : ""
        }`}
      >
        <TopInfoBar clinic={clinic} />
        <Navbar overHero fixedInShell compactOverride={compact} />
      </div>
      <div className="home-header-spacer" aria-hidden="true" />
    </>
  );
}
