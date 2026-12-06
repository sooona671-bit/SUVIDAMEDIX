"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Mail, MessageCircle, PhoneCall, X } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { Brand } from "@/components/Brand";
import type { ClinicSettings } from "@/lib/content";

const links = [
  ["Home", "home"],
  ["Services", "services"],
  ["Specialties", "specialties"],
  ["About", "about"],
  ["Doctors", "doctors"],
  ["Contact", "contact"],
];

export function Navbar({
  overHero = false,
  fixedInShell = false,
  scrolled = false,
  clinic,
}: {
  overHero?: boolean;
  fixedInShell?: boolean;
  scrolled?: boolean;
  clinic?: ClinicSettings | null;
}) {
  const [open, setOpen] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [active, setActive] = useState("");
  const [portalReady, setPortalReady] = useState(false);
  const pathname = usePathname();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const phone = clinic?.phone || "+977 974-3622500";
  const whatsapp = clinic?.whatsapp_number || phone;
  const email = clinic?.email || "suvidamedix@gmail.com";
  const whatsappDigits = whatsapp.replace(/\D/g, "");
  const openDrawer = () => {
    setDrawerVisible(true);
    setOpen(true);
  };
  const closeDrawer = () => setOpen(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    const sections = links
      .map(([, id]) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;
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
      { rootMargin: "-112px 0px -70% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const alreadyLocked = root.classList.contains("menu-scroll-locked");
    root.classList.add("menu-scroll-locked");
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      if (!alreadyLocked) root.classList.remove("menu-scroll-locked");
      document.removeEventListener("keydown", handleKeyDown);
      if (!window.matchMedia("(min-width: 1100px)").matches) {
        menuButtonRef.current?.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.matchMedia("(min-width: 1100px)").matches) closeDrawer();
    };
    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (open || !drawerVisible) return;
    const timeout = window.setTimeout(() => setDrawerVisible(false), 300);
    return () => window.clearTimeout(timeout);
  }, [open, drawerVisible]);

  const handleDrawerTransitionEnd = (
    event: React.TransitionEvent<HTMLElement>,
  ) => {
    if (
      !open &&
      event.target === drawerRef.current &&
      event.propertyName === "transform"
    ) {
      setDrawerVisible(false);
    }
  };

  const navigateToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    closeDrawer();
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
    <>
      <header
        className={`site-header ${
          fixedInShell ? "site-header-in-shell" : "sticky top-0"
        } z-50 border-b border-slate-200/70 bg-white/[0.72] shadow-[0_3px_14px_rgba(15,23,42,0.06)] backdrop-blur-xl ${
          scrolled ? "is-scrolled" : ""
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
          <nav className="site-nav-links ml-3 shrink-0 items-center gap-0.5 min-[1100px]:ml-4">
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
              ref={menuButtonRef}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="navbar-drawer"
              onClick={() => (open ? closeDrawer() : openDrawer())}
              className={`site-menu-button ${open ? "is-open" : ""}`}
            >
              <span className="site-menu-icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>
      {portalReady &&
        createPortal(
          <div
            className={`navbar-menu-overlay ${
              drawerVisible ? "is-visible" : ""
            } ${open ? "is-open" : ""}`}
            aria-hidden={!open}
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeDrawer}
              tabIndex={open ? 0 : -1}
              className="navbar-menu-backdrop"
            />
            <nav
              id="navbar-drawer"
              ref={drawerRef}
              className="navbar-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Main navigation"
              aria-hidden={!open}
              inert={!open}
              onTransitionEnd={handleDrawerTransitionEnd}
            >
              <div className="navbar-drawer-heading">
                <span className="text-sm font-bold text-slate-500">MENU</span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close menu"
                  onClick={closeDrawer}
                  tabIndex={open ? 0 : -1}
                  className="navbar-drawer-close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="navbar-drawer-links">
                {links.map(([label, id]) => (
                  <a
                    key={id}
                    href={`/#${id}`}
                    onClick={(event) => navigateToSection(event, id)}
                    className={`navbar-drawer-link ${
                      active === id ? "is-active" : ""
                    }`}
                    aria-current={active === id ? "location" : undefined}
                    tabIndex={open ? 0 : -1}
                  >
                    {label}
                  </a>
                ))}
              </div>
              <div className="navbar-drawer-actions">
                <SecondaryButton
                  href="/booking-status"
                  onClick={closeDrawer}
                  tabIndex={open ? 0 : -1}
                  className="w-full"
                >
                  TRACK BOOKING
                </SecondaryButton>
                <PrimaryButton
                  href="/#booking"
                  onClick={closeDrawer}
                  tabIndex={open ? 0 : -1}
                  className="w-full"
                >
                  BOOK APPOINTMENT
                </PrimaryButton>
              </div>
              <div className="navbar-drawer-contact">
                <a
                  href={`tel:${phone.replace(/\D/g, "")}`}
                  tabIndex={open ? 0 : -1}
                >
                  <PhoneCall aria-hidden="true" />
                  <span>{phone}</span>
                </a>
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={open ? 0 : -1}
                >
                  <MessageCircle aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a href={`mailto:${email}`} tabIndex={open ? 0 : -1}>
                  <Mail aria-hidden="true" />
                  <span>{email}</span>
                </a>
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}
