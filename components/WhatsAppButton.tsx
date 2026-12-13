"use client";

import {
  CalendarDays,
  MessageCircle,
  PhoneCall,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ClinicSettings } from "@/lib/content";

export function WhatsAppButton({ clinic }: { clinic?: ClinicSettings | null }) {
  const [formFocused, setFormFocused] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const [welcomeHidden, setWelcomeHidden] = useState(false);
  const [inAvoidedArea, setInAvoidedArea] = useState(false);
  const [divisionBarVisible, setDivisionBarVisible] = useState(false);
  const number = (clinic?.whatsapp_number || "+977 974-3622500").replace(/\D/g, "");
  const phone = (clinic?.phone || "+977 974-3622500").replace(/\D/g, "");

  useEffect(() => {
    const storageKey = "suvida-welcome-closed-until";
    try {
      const closedUntil = Number(window.localStorage.getItem(storageKey) || 0);
      if (closedUntil > Date.now()) {
        setWelcomeHidden(true);
        return;
      }
      if (closedUntil) window.localStorage.removeItem(storageKey);
    } catch (error) {
      console.error("[WhatsAppButton] Could not read welcome preference:", error);
    }
    const timer = window.setTimeout(() => setWelcomeVisible(true), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll(".division-cards, .hero-fixed-primary"),
    );
    if (!("IntersectionObserver" in window) || !targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setDivisionBarVisible(visible.size > 0);
      },
      { threshold: 0.1 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const targets = [
      document.querySelector("#booking"),
      document.querySelector("footer"),
    ].filter((target): target is Element => target !== null);
    if (!("IntersectionObserver" in window) || !targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setInAvoidedArea(visible.size > 0);
      },
      { threshold: 0.1 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      setFormFocused(
        target instanceof HTMLElement &&
          (target.matches("input, select, textarea") ||
            target.isContentEditable),
      );
    };
    const handleFocusOut = () => {
      window.setTimeout(() => {
        const target = document.activeElement;
        setFormFocused(
          target instanceof HTMLElement &&
            (target.matches("input, select, textarea") ||
              target.isContentEditable),
        );
      }, 0);
    };
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  if (!number) return null;
  const dismissWelcome = (remember: boolean) => {
    setWelcomeHidden(true);
    setWelcomeVisible(false);
    if (!remember) return;
    try {
      window.localStorage.setItem(
        "suvida-welcome-closed-until",
        String(Date.now() + 24 * 60 * 60 * 1000),
      );
    } catch (error) {
      console.error("[WhatsAppButton] Could not save welcome preference:", error);
    }
  };
  const showWelcome =
    welcomeVisible && !welcomeHidden && !formFocused && !inAvoidedArea;
  return (
    <div
      className={`fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2 transition-opacity duration-200 md:bottom-6 md:right-6 md:gap-3 ${
        formFocused || divisionBarVisible
          ? "pointer-events-none opacity-0"
          : "opacity-100"
      }`}
    >
      {showWelcome && (
        <div
          role="status"
          aria-live="polite"
          className="welcome-bubble mb-1 w-[min(320px,calc(100vw-32px))] rounded-[18px] border border-white/80 bg-white/85 p-4 text-left text-slate-800 shadow-[0_20px_60px_rgba(15,23,42,0.2)] backdrop-blur-xl"
        >
          <div className="flex items-start gap-3">
            <p className="min-w-0 flex-1 text-sm font-medium leading-relaxed">
              Namaste! Welcome to Suvida Medix. How can we help you today?
            </p>
            <button
              type="button"
              onClick={() => dismissWelcome(true)}
              aria-label="Close welcome message"
              className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href="/hospital#booking"
              onClick={() => dismissWelcome(false)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#0f9d8a] px-3 text-xs font-semibold text-white transition hover:bg-[#0b806f]"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Book appointment
            </a>
            <a
              href={`https://wa.me/${number}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => dismissWelcome(false)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#0f9d8a]" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      )}
      <a
        href={`tel:${phone}`}
        aria-label="Call Suvida Medix"
        tabIndex={formFocused ? -1 : 0}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--theme-primary)] text-white shadow-lg transition hover:scale-105 md:hidden"
      >
        <PhoneCall className="h-5 w-5" />
      </a>
      <a
        href={`https://wa.me/${number}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Suvida Medix on WhatsApp"
        tabIndex={formFocused ? -1 : 0}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 md:h-14 md:w-14"
      >
        <MessageCircle className="h-6 w-6 md:h-7 md:w-7" />
      </a>
    </div>
  );
}
