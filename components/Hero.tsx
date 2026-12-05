"use client";

import Image from "next/image";
import { ArrowDown, CalendarDays, Search } from "lucide-react";
import { SiteSettings } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

export function Hero({ settings }: { settings: SiteSettings | null }) {
  const stats = [
    [
      settings?.stat_1_value || "20K+",
      settings?.stat_1_label || "Patients Served Successfully",
    ],
    [
      settings?.stat_2_value || "30+",
      settings?.stat_2_label || "Board-Certified Specialists",
    ],
    [
      settings?.stat_3_value || "18",
      settings?.stat_3_label || "Medical Departments",
    ],
    [
      settings?.stat_4_value || "4.9/5",
      settings?.stat_4_label || "Average Patient Satisfaction",
    ],
  ];
  const headline = (settings?.hero_headline || "CARE THAT\nFEELS LIKE\nFAMILY")
    .trim()
    .toUpperCase();
  const lines =
    headline === "CARE THAT\nFEELS LIKE\nFAMILY"
      ? ["CARE THAT", "FEELS LIKE", "FAMILY"]
      : headline
          .split(/\r?\n|\|/)
          .map((line) => line.trim())
          .filter(Boolean);
  const heroImage = settings?.hero_image_url || "/images/hero-main.jpg";
  const mobileHeroImage = settings?.hero_mobile_image_url || heroImage;
  const useDefaultMobileCrop = !settings?.hero_mobile_image_url;

  return (
    <section
      id="home"
      className="hero-section relative flex w-full items-center overflow-hidden"
    >
      <div className="hero-photo-block absolute inset-0 overflow-hidden">
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className="hero-photo-image hero-image-desktop object-cover object-[70%_35%]"
        />
        <Image
          src={mobileHeroImage}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className={`hero-photo-image hero-image-mobile object-cover ${
            useDefaultMobileCrop
              ? "hero-mobile-image-crop"
              : "object-[center_40%]"
          }`}
        />
        <div
          className="hero-photo-overlay pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(30,58,95,0.80) 0%, rgba(30,58,95,0.45) 30%, rgba(30,58,95,0) 55%)",
          }}
          aria-hidden="true"
        />
      </div>
      <div className="hero-content relative z-10 mx-auto w-full max-w-[1600px] px-[clamp(16px,4vw,64px)] pb-8 pt-[84px] lg:pb-8 lg:pt-24">
        <div className="hero-grid grid min-h-[640px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="hero-copy-panel flex min-w-0 h-full flex-col justify-between pt-6 lg:col-span-6 lg:pt-8">
            <div className="hero-copy">
              <div className="hero-mark-drop mb-5 block">
                <Image
                  src="/images/logo-mark-trimmed.png"
                  alt="Suvida Medix logo"
                  width={120}
                  height={120}
                  unoptimized
                  className="hero-logo-mark hero-mark-float object-contain drop-shadow-[0_4px_24px_rgba(255,255,255,0.35)]"
                  priority
                />
              </div>
              <span
                className="hero-entrance mb-4 inline-block text-[11px] font-bold tracking-[.2em] text-white/90"
                style={{ animationDelay: "1000ms" }}
              >
                YOUR FAMILY&apos;S HEALTH PARTNER
              </span>
              <h1
                className="hero-entrance hero-headline mb-8 min-w-0 font-extrabold leading-[1.04] tracking-tight text-white drop-shadow-sm"
                style={{
                  animationDelay: "1100ms",
                }}
              >
                {lines.map((line, index) => (
                  <span key={`${line}-${index}`} className="block">
                    {index === 1 && (
                      <span
                        className="mr-3 inline-flex align-middle"
                      >
                        <span className="hero-logo-pill-hover inline-flex -translate-y-1">
                          <span className="hero-logo-pill relative inline-flex h-11 w-20 items-center justify-center overflow-hidden rounded-full border border-white/60 bg-white/40 p-1 backdrop-blur-md">
                            <Image
                              src="/images/logo-trimmed.png"
                              alt="Suvida Medix logo"
                              width={72}
                              height={40}
                              unoptimized
                              className="h-full w-full object-contain"
                            />
                          </span>
                        </span>
                      </span>
                    )}
                    {line}
                  </span>
                ))}
              </h1>
            </div>
            <p
              className="hero-entrance hero-paragraph min-w-0 max-w-sm text-[13px] font-medium leading-relaxed text-white drop-shadow-md"
              style={{ animationDelay: "1300ms" }}
            >
              {settings?.hero_subtext ||
                "At Suvida Medix, every patient is treated like one of our own. Experienced doctors, honest advice and modern care, all under one roof and always close to home."}
            </p>
            <div
              className="hero-entrance hero-buttons mb-14 flex w-full flex-col gap-3.5 min-[540px]:w-auto min-[540px]:flex-row"
              style={{ animationDelay: "1200ms" }}
            >
              <PrimaryButton
                href="/#booking"
                className="w-full shrink-0 whitespace-nowrap px-4 min-[540px]:w-auto"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                BOOK AN APPOINTMENT
              </PrimaryButton>
              <SecondaryButton
                href="/#doctors"
                glass="photo"
                className="w-full shrink-0 whitespace-nowrap px-4 min-[540px]:w-auto"
              >
                <Search className="h-3.5 w-3.5" />
                FIND A DOCTOR
              </SecondaryButton>
            </div>
          </div>
          <div className="hero-stats-panel flex min-w-0 h-full flex-col items-end justify-end gap-4 pb-12 pt-6 text-right lg:col-span-6 lg:pt-8">
            <div
              className="hero-stats w-full max-w-[520px] rounded-[24px] border p-3 text-white backdrop-blur-md sm:p-4"
              style={{
                background: "rgba(255,255,255,0.18)",
                borderColor: "rgba(255,255,255,0.35)",
              }}
            >
              <div className="hero-stats-grid grid grid-cols-2 items-center gap-3 text-center sm:grid-cols-4 sm:gap-4">
                {stats.map(([value, label]) => (
                  <Stat key={label} value={value} label={label} />
                ))}
              </div>
            </div>
            <a
              href="/#services"
              aria-label="Scroll to services"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/60 text-white backdrop-blur-sm"
            >
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="drop-shadow-sm">
      <div className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
        {value}
      </div>
      <div className="mt-1 text-[10px] font-medium leading-tight text-white/80 sm:text-xs">{label}</div>
    </div>
  );
}
