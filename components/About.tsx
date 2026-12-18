"use client";

import Image from "next/image";
import {
  CalendarDays,
  BadgeCheck,
  CalendarCheck,
  Eye,
  FlaskConical,
  HeartHandshake,
  Stethoscope,
  Search,
  Target,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AboutContent, SiteSettings } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { LogoWatermark } from "@/components/ui/LogoWatermark";
import { optimizedLocalImage } from "@/lib/image-assets";

const whyIcons = [
  Stethoscope,
  FlaskConical,
  CalendarCheck,
  HeartHandshake,
  BadgeCheck,
  Users,
];

export function About({
  content,
}: {
  content: AboutContent;
  settings: SiteSettings;
}) {
  const [photoFailed, setPhotoFailed] = useState(!content.photo_url);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setPhotoFailed(!content.photo_url);
  }, [content.photo_url]);

  const statements = [
    { title: "Our Mission", text: content.mission, Icon: Target },
    { title: "Our Vision", text: content.vision, Icon: Eye },
  ];
  const renderStatements = () => (
    <div className="grid gap-4 md:grid-cols-2">
      {statements.map(({ title, text, Icon }, index) => (
        <div
          key={title}
          className="about-card-reveal min-w-0"
          style={{ animationDelay: `${560 + index * 80}ms` }}
        >
          <article
            className="about-clean-card about-glass-card relative h-full rounded-[24px] p-7"
          >
            <div className="about-card-content">
              <div className="flex items-center gap-3">
                <span
                  className="about-statement-icon about-glass-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="about-card-title text-base font-bold">
                  {title}
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed">{text}</p>
            </div>
          </article>
        </div>
      ))}
    </div>
  );
  const intro = (
    <div className="about-intro max-w-[560px]">
      <p
        className="about-text-enter flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#0F9D8A]"
        style={{ animationDelay: "100ms" }}
      >
        <span className="h-px w-8 bg-[#0F9D8A]" />
        ABOUT US
      </p>
      <h2
        className="about-text-enter mt-3 text-[clamp(30px,3vw,44px)] font-extrabold leading-[1.08] tracking-tight text-[var(--theme-text)]"
        style={{ animationDelay: "220ms" }}
      >
        {content.heading}
      </h2>
      <p
        className="about-text-enter mt-4 max-w-[520px] text-base leading-[1.75] text-[#4B5563]"
        style={{ animationDelay: "340ms" }}
      >
        {content.paragraph}
      </p>
      <div
        className="about-text-enter mt-6 flex w-full flex-col gap-3 min-[768px]:flex-row min-[768px]:flex-wrap"
        style={{ animationDelay: "460ms" }}
      >
        <PrimaryButton
          href="/#booking"
          className="w-full shrink-0 whitespace-nowrap px-4 min-[768px]:w-auto"
        >
          <CalendarDays className="h-3.5 w-3.5" />
          BOOK AN APPOINTMENT
        </PrimaryButton>
        <SecondaryButton
          href="/#doctors"
          className="w-full shrink-0 whitespace-nowrap px-4 min-[768px]:w-auto"
        >
          <Search className="h-3.5 w-3.5" />
          MEET OUR DOCTORS
        </SecondaryButton>
      </div>
    </div>
  );
  return (
    <section
      id="about"
      ref={sectionRef}
      className={`about-reveal ${visible ? "about-reveal-visible" : ""} relative isolate overflow-clip scroll-mt-20 bg-white py-16 md:py-20 lg:py-24`}
    >
      <LogoWatermark side="right" />
      <div className="relative z-[1] mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
        <div className="about-feature-grid grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="about-photo-wrap relative order-1 lg:order-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-6 hidden h-56 w-56 rounded-full bg-sky-200/60 blur-3xl sm:block"
            />
            <div className="about-photo relative aspect-[4/3] overflow-hidden rounded-[28px] bg-slate-100 lg:aspect-auto lg:h-[560px]">
              {!photoFailed && content.photo_url ? (
                <Image
                  src={optimizedLocalImage(content.photo_url)}
                  alt="Suvida Medix care team"
                  fill
                  quality={90}
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 80vw, 50vw"
                  className="about-photo-image object-cover object-[center_30%]"
                  onError={() => setPhotoFailed(true)}
                  priority={false}
                />
              ) : (
                <div className="absolute inset-0 bg-slate-100" />
              )}
            </div>
          </div>
          <div className="order-2 lg:order-1">
            {intro}
          </div>
        </div>

        <div className="about-glass-section relative isolate mt-10 overflow-hidden rounded-[32px] p-5 sm:p-7 md:mt-14 md:p-10 lg:mt-16">
          <div
            aria-hidden="true"
            className="about-glass-blob about-glass-blob-teal"
          />
          <div
            aria-hidden="true"
            className="about-glass-blob about-glass-blob-blue"
          />
          <div
            aria-hidden="true"
            className="about-glass-blob about-glass-blob-peach"
          />
          <LogoWatermark side="left" />
          <div className="relative z-[1]">
            {renderStatements()}
            <div className="mt-10 md:mt-12">
              <h3 className="text-2xl font-bold tracking-tight text-[var(--theme-text)] md:text-3xl">
                Why choose Suvida Medix
              </h3>
              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {content.why_items.slice(0, 6).map((item, index) => {
                  const Icon = whyIcons[index];
                  return (
                    <div
                      key={`${item.title}-${index}`}
                      className="about-card-reveal"
                      style={{ animationDelay: `${index * 80}ms` }}
                    >
                      <article className="about-clean-card about-glass-card relative flex items-start gap-4 rounded-[24px] p-5">
                        <span
                          className="about-why-icon about-glass-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                          style={{ animationDelay: `${160 + index * 80}ms` }}
                        >
                          <Icon className="about-card-icon h-5 w-5" strokeWidth={1.8} />
                        </span>
                        <div className="min-w-0">
                          <h4 className="about-card-title text-sm font-bold">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-sm leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
