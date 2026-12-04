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
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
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
  const [paragraphExpanded, setParagraphExpanded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setPhotoFailed(!content.photo_url);
  }, [content.photo_url]);

  const setCardPointerPosition = (event: ReactPointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--card-pointer-x",
      `${event.clientX - bounds.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--card-pointer-y",
      `${event.clientY - bounds.top}px`,
    );
  };

  const statements = [
    { title: "Our Mission", text: content.mission, Icon: Target },
    { title: "Our Vision", text: content.vision, Icon: Eye },
  ];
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
      className={`about-reveal ${visible ? "about-reveal-visible" : ""} scroll-mt-20 bg-slate-50/70 py-20 md:py-24`}
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="relative mb-8 lg:mb-14">
          <div className="relative h-[560px] overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 md:h-[680px] md:rounded-[32px] lg:h-[720px]">
            {!photoFailed && content.photo_url ? (
              <Image
                src={optimizedLocalImage(content.photo_url)}
                alt="Suvida Medix care team"
                fill
                quality={90}
                sizes="(max-width: 768px) 100vw, 80vw"
                className="about-photo-image object-cover object-[center_25%] md:object-[center_30%]"
                onError={() => setPhotoFailed(true)}
                priority={false}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300" />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(46,74,107,0.75)_0%,rgba(46,74,107,0.42)_32%,rgba(46,74,107,0)_55%),linear-gradient(0deg,rgba(15,23,42,0.18)_0%,rgba(15,23,42,0)_28%)]"
            />
            <div className="about-stats-glass absolute bottom-[150px] left-4 right-4 z-10 rounded-[24px] border p-3 text-white shadow-xl backdrop-blur-xl sm:bottom-[150px] sm:left-auto sm:w-[min(520px,calc(100%-2rem))] sm:p-4 md:right-5 lg:bottom-5 lg:right-8">
              <div className="grid grid-cols-2 items-center text-center sm:grid-cols-4">
                {stats.map(([value, label], index) => (
                  <div
                    key={label}
                    className={`min-w-0 px-2 py-2 sm:px-2 ${
                      index % 2 === 1
                        ? "border-l border-white/35"
                        : ""
                    } ${
                      index > 1 ? "border-t border-white/35 sm:border-t-0" : ""
                    } ${
                      index > 0 ? "sm:border-l sm:border-white/35" : ""
                    }`}
                  >
                    <p className="truncate text-2xl font-extrabold tracking-tight text-white drop-shadow-sm md:text-3xl">
                      {value}
                    </p>
                    <p
                      title={label}
                      className="mt-1 text-[10px] font-medium leading-tight text-white/85 sm:text-[11px]"
                    >
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4 z-10 grid grid-cols-2 gap-2 sm:bottom-4 sm:left-6 sm:right-auto sm:w-[min(620px,calc(100%-2rem))] sm:gap-3 md:bottom-5 md:left-8 lg:left-10">
              {statements.map(({ title, text, Icon }, index) => (
                <div
                  key={title}
                  className="about-card-reveal min-w-0"
                  style={{ animationDelay: `${560 + index * 80}ms` }}
                >
                  <article
                    tabIndex={0}
                    onPointerMove={setCardPointerPosition}
                    onPointerDown={setCardPointerPosition}
                    className="about-interactive-card about-statement-card relative h-full overflow-hidden rounded-2xl border p-3 text-white shadow-lg backdrop-blur-xl sm:p-5"
                  >
                    <span className="about-card-ripple" aria-hidden="true" />
                    <div className="about-card-content">
                      <div className="flex items-center gap-2">
                        <span className="about-statement-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/15 text-teal-50 sm:h-9 sm:w-9">
                          <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                        </span>
                        <h3 className="about-card-title text-xs font-bold text-white sm:text-sm">
                          {title}
                        </h3>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-white/90 drop-shadow-sm sm:mt-3 sm:text-sm">
                        {text}
                      </p>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
          <div className="flex w-full flex-col pt-7 md:absolute md:inset-y-0 md:left-0 md:max-w-[620px] md:justify-center md:px-10 md:py-12 lg:px-14">
              <p
                className="about-text-enter flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#0F9D8A] md:text-white/90"
                style={{ animationDelay: "100ms" }}
              >
                <span className="h-px w-8 bg-[#0F9D8A] md:bg-white/80" />
                ABOUT US
              </p>
              <h2
                className="about-text-enter mt-3 text-[30px] font-extrabold leading-[1.04] tracking-tight text-[var(--theme-text)] md:mt-4 md:text-4xl md:text-white md:drop-shadow-[0_2px_8px_rgba(0,0,0,0.28)] lg:text-5xl"
                style={{ animationDelay: "220ms" }}
              >
                {content.heading}
              </h2>
              <p
                className={`about-text-enter mt-4 max-w-[540px] overflow-hidden text-[15px] leading-[1.7] text-slate-600 transition-[max-height] duration-300 ease-in-out md:mt-5 md:max-h-none md:text-base md:leading-7 md:text-white/[0.92] md:drop-shadow-md ${
                  paragraphExpanded ? "max-h-[1000px]" : "max-h-[4.85rem]"
                }`}
                style={{ animationDelay: "340ms" }}
              >
                {content.paragraph}
              </p>
              <button
                type="button"
                aria-expanded={paragraphExpanded}
                onClick={() => setParagraphExpanded((expanded) => !expanded)}
                className="mt-1 self-start text-sm font-semibold text-[#0F9D8A] underline underline-offset-2 md:hidden"
              >
                {paragraphExpanded ? "Read less" : "Read more"}
              </button>
              <div
                className="about-text-enter mt-6 flex w-full flex-col gap-3 pb-2 md:mt-7 md:w-auto md:flex-row md:flex-wrap md:pb-0"
                style={{ animationDelay: "460ms" }}
              >
                <PrimaryButton
                  href="/#booking"
                  className="w-full shrink-0 whitespace-nowrap px-4 md:w-auto"
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  BOOK AN APPOINTMENT
                </PrimaryButton>
                <SecondaryButton
                  href="/#doctors"
                  glass="photo"
                  className="w-full shrink-0 whitespace-nowrap px-4 !text-white md:w-auto md:hover:!text-white"
                >
                  <Search className="h-3.5 w-3.5" />
                  MEET OUR DOCTORS
                </SecondaryButton>
              </div>
          </div>
        </div>

        <div className="relative isolate mt-12 overflow-hidden rounded-[28px] px-4 py-8 md:mt-20 md:px-8 md:py-10">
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
                    tabIndex={0}
                    onPointerMove={setCardPointerPosition}
                    onPointerDown={setCardPointerPosition}
                    className="about-interactive-card about-why-card relative flex items-start gap-4 overflow-hidden rounded-2xl border border-white/80 bg-white/70 p-5 shadow-[0_12px_30px_rgba(15,23,42,0.08)] backdrop-blur-md"
                  >
                    <span className="about-card-ripple" aria-hidden="true" />
                    <span
                      className="about-why-icon relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[var(--theme-primary)]"
                      style={{ animationDelay: `${160 + index * 80}ms` }}
                    >
                      <Icon className="about-card-icon h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <div className="about-card-content relative z-[1]">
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
