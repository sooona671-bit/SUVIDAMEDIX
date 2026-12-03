"use client";

import Image from "next/image";
import {
  BadgeCheck,
  CalendarCheck,
  Eye,
  FlaskConical,
  HeartHandshake,
  Stethoscope,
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

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`about-reveal ${visible ? "about-reveal-visible" : ""} scroll-mt-20 bg-white py-20 md:py-24`}
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="relative mb-8 lg:mb-14">
          <div className="relative h-[300px] overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 md:h-[520px] md:rounded-[32px] lg:h-[620px]">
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
              className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,27,51,0.9)_0%,rgba(11,27,51,0.76)_30%,rgba(11,27,51,0.46)_58%,transparent_100%),linear-gradient(0deg,rgba(11,27,51,0.25),transparent_38%)] max-md:bg-[linear-gradient(0deg,rgba(11,27,51,0.22),transparent_42%)]"
            />
            <div className="absolute bottom-4 left-4 w-[140px] rounded-2xl border border-white/60 bg-white/75 px-3 py-2 text-slate-900 shadow-lg backdrop-blur-xl md:bottom-auto md:left-auto md:right-5 md:top-5 md:w-auto md:rounded-full md:px-4 md:py-2.5 lg:right-8 lg:top-8">
              <p className="truncate text-base font-extrabold leading-tight tracking-tight md:text-lg lg:text-xl">
                {settings.stat_1_value}
              </p>
              <p
                title={settings.stat_1_label}
                className="truncate text-[10px] font-semibold text-slate-600 md:text-[11px]"
              >
                {settings.stat_1_label}
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col pt-7 md:absolute md:inset-y-0 md:left-0 md:max-w-[620px] md:justify-center md:px-10 md:py-12 lg:px-14">
              <p
                className="about-text-enter flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-[#0F9D8A] md:text-white/90"
                style={{ animationDelay: "100ms" }}
              >
                <span className="h-px w-8 bg-[#0F9D8A]" />
                ABOUT US
              </p>
              <h2
                className="about-text-enter mt-3 text-[30px] font-bold leading-tight tracking-tight text-[var(--theme-text)] md:mt-4 md:text-4xl md:text-white lg:text-5xl"
                style={{ animationDelay: "220ms" }}
              >
                {content.heading}
              </h2>
              <p
                className={`about-text-enter mt-4 max-w-[540px] overflow-hidden text-[15px] leading-[1.7] text-slate-600 transition-[max-height] duration-300 ease-in-out md:mt-5 md:max-h-none md:text-base md:leading-7 md:text-white/90 ${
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
                  className="min-h-12 w-full shrink-0 whitespace-nowrap px-4 md:w-auto"
                >
                  BOOK AN APPOINTMENT
                </PrimaryButton>
                <SecondaryButton
                  href="/#doctors"
                  glass="photo"
                  className="min-h-12 w-full shrink-0 whitespace-nowrap px-4 !text-[var(--theme-text)] md:w-auto md:!text-white md:hover:!text-slate-900"
                >
                  MEET OUR DOCTORS
                </SecondaryButton>
              </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:absolute lg:-bottom-10 lg:left-8 lg:mt-0 lg:w-[min(760px,calc(100%-4rem))]">
            {statements.map(({ title, text, Icon }, index) => (
              <div
                key={title}
                className="about-card-reveal"
                style={{ animationDelay: `${560 + index * 80}ms` }}
              >
                <article
                  tabIndex={0}
                  onPointerMove={setCardPointerPosition}
                  onPointerDown={setCardPointerPosition}
                  className="about-interactive-card about-statement-card relative overflow-hidden rounded-2xl border border-white/80 bg-white/70 p-5 shadow-[0_16px_38px_rgba(15,23,42,0.16)] backdrop-blur-xl sm:p-6"
                >
                  <span className="about-card-ripple" aria-hidden="true" />
                  <div className="about-card-content">
                    <div className="flex items-center gap-2.5">
                      <span className="about-statement-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/70 text-[#0F9D8A]">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <h3 className="about-card-title text-sm font-bold text-[var(--theme-text)]">
                        {title}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {text}
                    </p>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 md:mt-20">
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
                    className="about-interactive-card about-why-card relative flex items-start gap-4 overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-white/90 p-5 backdrop-blur-xl"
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
