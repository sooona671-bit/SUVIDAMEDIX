"use client";

import Image from "next/image";
import {
  BadgeCheck,
  CalendarCheck,
  FlaskConical,
  HeartHandshake,
  Stethoscope,
  Users,
} from "lucide-react";
import { useState } from "react";
import { AboutContent } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

const whyIcons = [
  Stethoscope,
  FlaskConical,
  CalendarCheck,
  HeartHandshake,
  BadgeCheck,
  Users,
];

export function About({ content }: { content: AboutContent }) {
  const [photoFailed, setPhotoFailed] = useState(!content.photo_url);
  return (
    <section id="about" className="scroll-mt-20 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--theme-muted)]">
              ABOUT US
            </p>
            <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-[var(--theme-text)] md:text-5xl">
              {content.heading}
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
              {content.paragraph}
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                ["Our Mission", content.mission],
                ["Our Vision", content.vision],
              ].map(([title, text]) => (
                <article
                  key={title}
                  className="rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5"
                >
                  <h3 className="text-sm font-bold text-[var(--theme-text)]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {text}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <PrimaryButton href="/#booking">Book an Appointment</PrimaryButton>
              <SecondaryButton href="/#doctors">Meet Our Doctors</SecondaryButton>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-2xl lg:ml-auto">
            <div
              aria-hidden="true"
              className="absolute -left-7 -top-7 h-48 w-48 rounded-[38%_62%_61%_39%/42%_44%_56%_58%] bg-slate-100 md:-left-10 md:-top-10 md:h-64 md:w-64"
            />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-100 via-white to-slate-200 shadow-sm">
              {!photoFailed ? (
                <Image
                  src={content.photo_url}
                  alt="Suvida Medix care team"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  onError={() => setPhotoFailed(true)}
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-slate-100 via-white to-slate-200" />
              )}
            </div>
            <div className="absolute -bottom-5 left-4 rounded-2xl border border-white/70 bg-white/75 px-5 py-4 shadow-lg backdrop-blur-md sm:bottom-7 sm:-left-7">
              <p className="text-2xl font-extrabold tracking-tight text-[var(--theme-text)]">
                20K+
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">
                Patients Served
              </p>
            </div>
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
