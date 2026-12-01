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
          <div className="relative h-[420px] overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 sm:h-[520px] lg:h-[620px]">
            {!photoFailed && content.photo_url ? (
              <Image
                src={optimizedLocalImage(content.photo_url)}
                alt="Suvida Medix care team"
                fill
                quality={90}
                sizes="(max-width: 768px) 100vw, 80vw"
                className="about-photo-image object-cover object-[center_30%]"
                onError={() => setPhotoFailed(true)}
                priority={false}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,27,51,0.9)_0%,rgba(11,27,51,0.76)_30%,rgba(11,27,51,0.46)_58%,transparent_100%),linear-gradient(0deg,rgba(11,27,51,0.25),transparent_38%)] max-sm:bg-[linear-gradient(90deg,rgba(11,27,51,0.88)_0%,rgba(11,27,51,0.68)_65%,rgba(11,27,51,0.28)_100%),linear-gradient(0deg,rgba(11,27,51,0.34),transparent_48%)]"
            />
            <div className="absolute right-5 top-5 rounded-full border border-white/60 bg-white/70 px-4 py-2.5 text-slate-900 shadow-lg backdrop-blur-xl sm:right-8 sm:top-8">
              <p className="text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
                {settings.stat_1_value}
              </p>
              <p className="text-[11px] font-semibold text-slate-600">
                {settings.stat_1_label}
              </p>
            </div>
            <div className="absolute inset-y-0 left-0 flex w-full max-w-[620px] flex-col justify-center px-6 py-12 sm:px-10 lg:px-14">
              <p
                className="about-text-enter flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-white/90"
                style={{ animationDelay: "100ms" }}
              >
                <span className="h-px w-8 bg-[#0F9D8A]" />
                ABOUT US
              </p>
              <h2
                className="about-text-enter mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
                style={{ animationDelay: "220ms" }}
              >
                {content.heading}
              </h2>
              <p
                className="about-text-enter mt-5 max-w-[540px] text-sm leading-7 text-white/90 sm:text-base"
                style={{ animationDelay: "340ms" }}
              >
                {content.paragraph}
              </p>
              <div
                className="about-text-enter mt-7 flex flex-wrap gap-3"
                style={{ animationDelay: "460ms" }}
              >
                <PrimaryButton href="/#booking">
                  BOOK AN APPOINTMENT
                </PrimaryButton>
                <SecondaryButton
                  href="/#doctors"
                  glass="photo"
                  className="!text-white hover:!text-slate-900"
                >
                  MEET OUR DOCTORS
                </SecondaryButton>
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:absolute lg:-bottom-10 lg:left-8 lg:mt-0 lg:w-[min(760px,calc(100%-4rem))]">
            {statements.map(({ title, text, Icon }, index) => (
              <article
                key={title}
                className="about-card-enter rounded-2xl border border-white/80 bg-white/70 p-5 shadow-[0_16px_38px_rgba(15,23,42,0.16)] backdrop-blur-xl sm:p-6"
                style={{ animationDelay: `${560 + index * 140}ms` }}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className="h-5 w-5 text-[#0F9D8A]"
                    strokeWidth={1.8}
                  />
                  <h3 className="text-sm font-bold text-[var(--theme-text)]">
                    {title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {text}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <h3 className="text-2xl font-bold tracking-tight text-[var(--theme-text)] md:text-3xl">
            Why choose Suvida Medix
          </h3>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.why_items.slice(0, 6).map((item, index) => {
              const Icon = whyIcons[index];
              return (
                <article
                  key={`${item.title}-${index}`}
                  className="flex items-start gap-4 rounded-2xl border border-[var(--theme-border)] bg-white p-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[var(--theme-primary)]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--theme-text)]">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
