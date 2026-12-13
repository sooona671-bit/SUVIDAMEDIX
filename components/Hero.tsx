"use client";

import Image from "next/image";
import { CalendarDays, Search } from "lucide-react";
import type { GroupDivision, SiteSettings } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { DivisionCards } from "@/components/DivisionCards";

function versionedImageUrl(url: string, updatedAt: string) {
  if (!updatedAt) return url;
  return `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(updatedAt)}`;
}

export function Hero({
  settings,
  divisions,
}: {
  settings: SiteSettings | null;
  divisions: GroupDivision[];
}) {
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
  return (
    <section id="home" className="hero-fixed relative w-full">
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
            className="mb-5 h-[clamp(72px,6vw,120px)] w-[clamp(72px,6vw,120px)] overflow-visible object-contain drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]"
          />
          <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 sm:text-xs">
            {settings?.hero_label || "YOUR FAMILY'S HEALTH PARTNER"}
          </span>
          <h1 className="max-w-[740px] text-[clamp(40px,4.4vw,76px)] font-extrabold leading-[1.03] tracking-tight text-white drop-shadow-md">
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
              href="/hospital#booking"
              className="hero-fixed-primary w-full min-[540px]:w-auto"
            >
              <CalendarDays className="h-4 w-4" />
              BOOK AN APPOINTMENT
            </PrimaryButton>
            <SecondaryButton
              href="/hospital#doctors"
              className="hero-fixed-secondary w-full min-[540px]:w-auto"
            >
              <Search className="h-4 w-4" />
              FIND A DOCTOR
            </SecondaryButton>
          </div>
        </div>
        <DivisionCards
          divisions={divisions}
          className="hospital-division-cards"
        />
      </div>
    </section>
  );
}
