"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = [
  "main > section:not(#home) h2",
  "main > section:not(#home) h3",
  "main > section:not(#home) p",
  "main > section:not(#home) article",
  "main > section:not(#home) .grid > *",
  "main > section:not(#home) img",
].join(",");

export function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
    );
    if (!targets.length) return;

    let observer: IntersectionObserver | null = null;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            target.dataset.siteReveal = "visible";
            observer?.unobserve(target);
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
      );
      targets.forEach((target) => {
        const grid = target.parentElement?.classList.contains("grid")
          ? target.parentElement
          : null;
        const gridIndex = grid
          ? Array.from(grid.children).indexOf(target)
          : -1;
        target.style.setProperty(
          "--site-reveal-delay",
          gridIndex >= 0 ? `${Math.min(gridIndex, 8) * 80}ms` : "0ms",
        );
        target.dataset.siteReveal = "pending";
        observer?.observe(target);
      });
    } catch (error) {
      targets.forEach((target) => delete target.dataset.siteReveal);
      observer?.disconnect();
      console.error("[ScrollReveal] Could not initialize reveal observer:", error);
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) {
      targets.forEach((target) => {
        target.dataset.siteReveal = "visible";
        observer?.unobserve(target);
      });
      return () => observer?.disconnect();
    }

    const photos = Array.from(
      document.querySelectorAll<HTMLElement>("main > section:not(#home) img"),
    );
    photos.forEach((photo) => photo.classList.add("site-parallax-image"));
    let scheduled = false;
    const updateParallax = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        for (const photo of photos) {
          const rect = photo.getBoundingClientRect();
          const distance = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.035;
          photo.style.setProperty(
            "--site-parallax-y",
            `${Math.max(-20, Math.min(20, distance)).toFixed(1)}px`,
          );
        }
        scheduled = false;
      });
    };
    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax);

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
      photos.forEach((photo) => {
        photo.classList.remove("site-parallax-image");
        photo.style.removeProperty("--site-parallax-y");
      });
    };
  }, []);

  return null;
}
