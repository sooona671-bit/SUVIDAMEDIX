"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Mail,
  MessageCircle,
  PhoneCall,
  X,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import type { ClinicSettings } from "@/lib/content";

const divisions = [
  ["Hospital", "/hospital"],
  ["Medical Supplier", "/medical-supplier"],
  ["Pharmacy", "/pharmacy"],
];

const hospitalNavigation = [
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
  scrolled = false,
  clinic,
}: {
  overHero?: boolean;
  fixedInShell?: boolean;
  scrolled?: boolean;
  clinic?: Partial<ClinicSettings> | null;
}) {
  const [open, setOpen] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [currentHash, setCurrentHash] = useState("");
  const [divisionMenuOpen, setDivisionMenuOpen] = useState(false);
  const [mobileDivisionsOpen, setMobileDivisionsOpen] = useState(false);
  const pathname = usePathname();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const phone = clinic?.phone || clinic?.appointment_phone || "";
  const whatsapp = (clinic?.whatsapp_number || "").replace(/\D/g, "");
  const email = clinic?.email || "";
  const isSupplier = pathname === "/medical-supplier";
  const isPharmacy = pathname === "/pharmacy";
  const isHospital = pathname === "/hospital";
  const divisionLinks = [
    ["Home (all divisions)", "/"],
    ["Medical Supplier", "/medical-supplier"],
    ["Pharmacy", "/pharmacy"],
  ];
  const contactHref =
    pathname === "/"
      ? "#contact"
      : pathname === "/hospital"
        ? "/hospital#contact"
        : isSupplier || isPharmacy
          ? whatsapp
            ? `https://wa.me/${whatsapp}`
            : email
              ? `mailto:${email}`
              : "/hospital#contact"
          : whatsapp
            ? `https://wa.me/${whatsapp}`
            : email
              ? `mailto:${email}`
              : "/hospital#contact";
  const contactTarget = contactHref.startsWith("https://") ? "_blank" : undefined;
  const navigation = isSupplier
    ? [
        ["Home", "/"],
        ["Products", "/medical-supplier#coming-soon"],
        ["Contact", contactHref],
      ]
    : isPharmacy
      ? [
          ["Home", "/"],
          ["Services", "/pharmacy#coming-soon"],
          ["Contact", contactHref],
        ]
      : hospitalNavigation.map(([label, section]) => [
          label,
          label === "Contact" && pathname === "/"
            ? "#contact"
            : label === "Home"
              ? pathname === "/hospital"
                ? "#home"
                : "/"
              : pathname === "/hospital"
                ? `#${section}`
                : `/hospital#${section}`,
        ]);
  const actionHref = isSupplier || isPharmacy ? contactHref : "/hospital#booking";
  const actionLabel = isSupplier || isPharmacy ? "Contact us" : "Book appointment";

  const closeDrawer = () => setOpen(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    closeDrawer();
    setDivisionMenuOpen(false);
    setMobileDivisionsOpen(false);
    setCurrentHash(window.location.hash.slice(1));
  }, [pathname]);

  useEffect(() => {
    const updateHash = () => setCurrentHash(window.location.hash.slice(1));
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  useEffect(() => {
    if (!divisionMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDivisionMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [divisionMenuOpen]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const alreadyLocked = root.classList.contains("menu-scroll-locked");
    root.classList.add("menu-scroll-locked");
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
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

  const active = (href: string) => {
    if (href.includes("#")) {
      const [path, hash] = href.split("#");
      const targetPath = path || pathname;
      return (
        pathname === targetPath &&
        (currentHash ? currentHash === hash : hash === "home" && pathname === "/hospital")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  const actionButton = (mobile = false) => (
    <a
      href={actionHref}
      target={actionHref.startsWith("https://") ? "_blank" : undefined}
      rel={actionHref.startsWith("https://") ? "noreferrer" : undefined}
      onClick={mobile ? closeDrawer : undefined}
      tabIndex={mobile ? (open ? 0 : -1) : undefined}
      className="site-book-button"
    >
      {actionLabel}
    </a>
  );

  return (
    <>
      <header
        className={`site-header ${
          fixedInShell ? "site-header-in-shell" : "sticky top-0"
        } z-50 border-b border-slate-200/70 bg-white/[0.72] shadow-[0_3px_14px_rgba(15,23,42,0.06)] backdrop-blur-xl ${
          scrolled ? "is-scrolled" : ""
        } ${overHero && !fixedInShell ? "site-header-over-hero" : ""}`}
      >
        <div className="site-header-inner mx-auto flex h-14 w-full max-w-[1600px] items-center px-[clamp(16px,4vw,64px)] min-[1024px]:h-16">
          <Brand
            priority
            className="shrink-0"
            imageClassName="h-9 w-9"
            wordmarkClassName="max-[479px]:hidden"
          />
          <nav aria-label="Main navigation" className="site-nav-links ml-auto items-center gap-1">
            {navigation.map(([label, href]) => (
              <a
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={`site-nav-link ${active(href) ? "is-active" : ""}`}
              >
                {label}
              </a>
            ))}
            {isHospital && (
              <div
                className="site-services-menu"
                onBlur={(event) => {
                  if (
                    !event.currentTarget.contains(
                      event.relatedTarget as Node | null,
                    )
                  ) {
                    setDivisionMenuOpen(false);
                  }
                }}
              >
                <button
                  type="button"
                  className="site-nav-link site-divisions-trigger"
                  aria-haspopup="true"
                  aria-expanded={divisionMenuOpen}
                  onClick={() => setDivisionMenuOpen((current) => !current)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setDivisionMenuOpen(true);
                    }
                  }}
                >
                  Our Divisions
                  <ChevronDown
                    aria-hidden="true"
                    className={divisionMenuOpen ? "is-rotated" : ""}
                  />
                </button>
                <div
                  className={`site-services-dropdown ${
                    divisionMenuOpen ? "is-open" : ""
                  }`}
                  role="menu"
                >
                  {divisionLinks.map(([label, href]) => (
                    <a
                      key={href}
                      href={href}
                      role="menuitem"
                      tabIndex={divisionMenuOpen ? 0 : -1}
                      onClick={() => setDivisionMenuOpen(false)}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {actionButton()}
          </nav>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="navbar-drawer"
            onClick={() => {
              if (open) closeDrawer();
              else {
                setDrawerVisible(true);
                setOpen(true);
              }
            }}
            className={`site-menu-button ${open ? "is-open" : ""}`}
          >
            <span className="site-menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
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
                <Brand
                  className="shrink-0"
                  imageClassName="h-9 w-9"
                  wordmarkClassName="text-base"
                />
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
                {navigation.map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    target={href.startsWith("https://") ? "_blank" : undefined}
                    rel={href.startsWith("https://") ? "noreferrer" : undefined}
                    onClick={closeDrawer}
                    className={`navbar-drawer-link ${active(href) ? "is-active" : ""}`}
                    aria-current={active(href) ? "page" : undefined}
                    tabIndex={open ? 0 : -1}
                  >
                    {label}
                  </a>
                ))}
              </div>
              {isHospital ? (
                <div className="navbar-drawer-divisions">
                  <button
                    type="button"
                    className="navbar-drawer-divisions-toggle"
                    aria-expanded={mobileDivisionsOpen}
                    onClick={() =>
                      setMobileDivisionsOpen((current) => !current)
                    }
                    tabIndex={open ? 0 : -1}
                  >
                    <span>Our Divisions</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={mobileDivisionsOpen ? "is-rotated" : ""}
                    />
                  </button>
                  {mobileDivisionsOpen &&
                    divisionLinks.map(([label, href]) => (
                      <a
                        key={href}
                        href={href}
                        onClick={closeDrawer}
                        className={`navbar-drawer-service-link ${active(href) ? "is-active" : ""}`}
                        aria-current={active(href) ? "page" : undefined}
                        tabIndex={open ? 0 : -1}
                      >
                        {label}
                      </a>
                    ))}
                </div>
              ) : (
                <div className="navbar-drawer-divisions">
                  <p>Our divisions</p>
                  {divisions.map(([label, href]) => (
                    <a
                      key={href}
                      href={href}
                      onClick={closeDrawer}
                      className={`navbar-drawer-service-link ${active(href) ? "is-active" : ""}`}
                      aria-current={active(href) ? "page" : undefined}
                      tabIndex={open ? 0 : -1}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
              <div className="navbar-drawer-actions">
                {actionButton(true)}
              </div>
              <div className="navbar-drawer-contact">
                {phone && (
                  <a href={`tel:${phone.replace(/\D/g, "")}`} tabIndex={open ? 0 : -1}>
                    <PhoneCall aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                )}
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={open ? 0 : -1}
                  >
                    <MessageCircle aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`} tabIndex={open ? 0 : -1}>
                    <Mail aria-hidden="true" />
                    <span>{email}</span>
                  </a>
                )}
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}
