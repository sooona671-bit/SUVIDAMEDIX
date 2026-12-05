"use client";

import Image from "next/image";
import { CalendarDays, Search } from "lucide-react";
import type { SiteSettings } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

function versionedImageUrl(url: string, updatedAt: string) {
  if (!updatedAt) return url;
  return `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(updatedAt)}`;
}

export function Hero({ settings }: { settings: SiteSettings | null }) {
  const heroImage = settings?.hero_image_url || "/images/hero-main.jpg";
  const desktopImage = versionedImageUrl(
    heroImage,
    settings?.updated_at || "",
  );
  const mobileImage = settings?.hero_mobile_image_url
    ? versionedImageUrl(settings.hero_mobile_image_url, settings.updated_at || "")
    : desktopImage;
  const headline = (
    settings?.hero_headline || "CARE THAT\nFEELS LIKE\nFAMILY"
  )
    .trim()
    .toUpperCase()
    .split(/\r?\n|\|/)
    .map((line) => line.trim())
    .filter(Boolean);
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

  return (
    <section id="home" className="hero-fixed relative w-full overflow-hidden">
      <div className="hero-fixed-photo absolute inset-0 overflow-hidden">
        <Image
          src={desktopImage}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className={`hero-fixed-image hero-fixed-image-desktop object-cover ${
            settings?.hero_mobile_image_url
              ? "hero-fixed-desktop-with-mobile"
              : "hero-fixed-mobile-crop"
          }`}
        />
        {settings?.hero_mobile_image_url && (
          <Image
            src={mobileImage}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="hero-fixed-image hero-fixed-image-mobile object-cover"
          />
        )}
        <div className="hero-fixed-overlay absolute inset-0" />
      </div>

      <div className="hero-fixed-content relative z-10 mx-auto flex h-full w-full max-w-[1600px] items-center px-[clamp(20px,5vw,80px)]">
        <div className="hero-fixed-copy w-full max-w-[720px] text-white">
          <Image
            src="/images/logo-mark-trimmed.png"
            alt="Suvida Medix logo"
            width={150}
            height={150}
            unoptimized
            priority
            className="mb-5 h-[clamp(72px,8vw,130px)] w-[clamp(72px,8vw,130px)] object-contain drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]"
          />
          <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 sm:text-xs">
            {settings?.hero_label || "YOUR FAMILY'S HEALTH PARTNER"}
          </span>
          <h1 className="max-w-[740px] text-[clamp(40px,5.2vw,80px)] font-extrabold leading-[1.03] tracking-tight text-white drop-shadow-md">
            {headline.map((line, index) => (
              <span className="block" key={`${line}-${index}`}>
                {line}
              </span>
            ))}
          </h1>
          {settings?.hero_subtext && (
            <p className="mt-5 max-w-[560px] text-[clamp(15px,1.15vw,18px)] font-medium leading-relaxed text-white/90 drop-shadow-sm">
              {settings.hero_subtext}
            </p>
          )}
          <div className="mt-7 flex flex-col gap-3 min-[540px]:flex-row">
            <PrimaryButton
              href="/#booking"
              className="hero-fixed-primary w-full min-[540px]:w-auto"
            >
              <CalendarDays className="h-4 w-4" />
              BOOK AN APPOINTMENT
            </PrimaryButton>
            <SecondaryButton
              href="/#doctors"
              className="hero-fixed-secondary w-full min-[540px]:w-auto"
            >
              <Search className="h-4 w-4" />
              FIND A DOCTOR
            </SecondaryButton>
          </div>
        </div>

        <div className="hero-fixed-stats absolute bottom-8 right-[clamp(20px,5vw,80px)] grid w-[min(580px,45vw)] grid-cols-4 gap-4 rounded-[22px] border border-white/35 bg-white/15 p-5 text-center text-white shadow-xl backdrop-blur-xl">
          {stats.map(([value, label]) => (
            <div key={label} className="min-w-0">
              <div className="text-[clamp(24px,2.2vw,40px)] font-extrabold leading-none">
                {value}
              </div>
              <div className="mt-2 text-xs leading-snug text-white/85">
                {label}
              </div>
            </div>
          ))}
        </div>

        <div className="hero-fixed-mobile-stats">
          {stats.map(([value, label]) => (
            <div key={label} className="hero-fixed-mobile-stat">
              <div className="text-2xl font-extrabold leading-none">{value}</div>
              <div className="mt-1 text-[11px] leading-snug text-white/80">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
