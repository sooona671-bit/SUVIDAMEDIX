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
  settings,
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
            className="about-clean-card relative h-full overflow-hidden rounded-[20px] border border-[#EEF2F6] bg-white p-5 text-[var(--theme-text)] sm:p-6"
          >
            <div className="about-card-content">
              <div className="flex items-center gap-3">
                <span
                  className="about-statement-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#0F9D8A]/15 bg-[#0F9D8A]/10 text-[#0F9D8A]"
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="about-card-title text-base font-bold text-[var(--theme-text)]">
                  {title}
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">{text}</p>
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
  const stats = [
    [
      settings.stat_1_value || "20K+",
      settings.stat_1_label || "Patients Served Successfully",
    ],
    [
      settings.stat_2_value || "30+",
      settings.stat_2_label || "Board-Certified Specialists",
    ],
    [
      settings.stat_3_value || "18",
      settings.stat_3_label || "Medical Departments",
    ],
    [
      settings.stat_4_value || "4.9/5",
      settings.stat_4_label || "Average Patient Satisfaction",
    ],
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`about-reveal ${visible ? "about-reveal-visible" : ""} scroll-mt-20 bg-white py-16 md:py-20 lg:py-24`}
    >
      <div className="mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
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
              <div className="about-photo-stat absolute bottom-4 left-4 z-10 max-w-[calc(100%-2rem)] rounded-2xl border border-white/40 bg-white/20 px-4 py-3 text-white shadow-lg backdrop-blur-xl sm:bottom-5 sm:left-5">
                <p className="text-2xl font-extrabold tracking-tight drop-shadow-sm">
                  {stats[0][0]}
                </p>
                <p className="mt-0.5 text-xs font-medium leading-snug text-white drop-shadow-sm">
                  {stats[0][1]}
                </p>
              </div>
            </div>
          </div>
          <div className="order-2 lg:order-1">
            {intro}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 min-[768px]:grid-cols-4 sm:gap-4 lg:mt-14">
          {stats.map(([value, label], index) => (
            <article
              key={label}
              className="about-card-reveal about-clean-card rounded-[20px] border border-[#EEF2F6] bg-white p-4 sm:p-5 lg:p-6"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <p className="break-words text-2xl font-extrabold tracking-tight text-[var(--theme-text)] sm:text-3xl">
                {value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {label}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 lg:mt-10">
          {renderStatements()}
        </div>

        <div className="relative isolate mt-12 overflow-hidden rounded-[28px] px-4 py-8 md:mt-16 md:px-8 md:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 top-0 -z-10 h-64 w-64 rounded-full bg-[#0F9D8A]/[0.08] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-72 w-72 rounded-full bg-sky-300/20 blur-3xl"
          />
          <h3 className="text-2xl font-bold tracking-tight text-[var(--theme-text)] md:text-3xl">
            Why choose Suvida Medix
          </h3>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.why_items.slice(0, 6).map((item, index) => {
              const Icon = whyIcons[index];
              return (
                <div
                  key={`${item.title}-${index}`}
                  className="about-card-reveal"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <article
                    className="about-clean-card relative flex items-start gap-4 rounded-[20px] border border-[#EEF2F6] bg-white p-5"
                  >
                    <span
                      className="about-why-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A]"
                      style={{ animationDelay: `${160 + index * 80}ms` }}
                    >
                      <Icon className="about-card-icon h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0">
                      <h4 className="about-card-title text-sm font-bold text-[var(--theme-text)]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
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
    </section>
  );
}
