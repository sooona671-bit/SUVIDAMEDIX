"use client";

import { ArrowDown, CalendarDays, Search } from "lucide-react";
import { SiteSettings } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

const badge =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAOs_3HSpUuRt-MhDxBpAf9u7ygTpXM5iTx7lUuTDbtsizLiHiAQdUjGLtODFVtU9YNnmdAoVBMCub1Rp3B9_SFc6Jz3mFLynXE-Jzq1XgEyJ27_zMurNB1bXtMx23WgaqDPrbOpi5qDo1muAg6_G69k8ti1JsRt7ig6J3kMxIZlaV_B_uXSjtrUtPVwpT_Gr6hyn4nPMXzJMARr3yHn5jNqudqXkFuZs7azjnQkzKw";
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
  const headline = (settings?.hero_headline || "HEALTHCARE DESIGNED AROUND YOU")
    .trim()
    .toUpperCase();
  const lines =
    headline === "HEALTHCARE DESIGNED AROUND YOU"
      ? ["HEALTHCARE", "DESIGNED", "AROUND YOU"]
      : headline
          .split(/\r?\n|\|/)
          .map((line) => line.trim())
          .filter(Boolean);

  return (
    <section
      id="hero"
      className="relative flex min-h-[90vh] w-full items-center overflow-hidden pt-20"
      style={{
        backgroundImage: "url('/images/hero-main.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "70% center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(30,58,95,0.80) 0%, rgba(30,58,95,0.45) 30%, rgba(30,58,95,0) 55%)",
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-12 lg:px-14 lg:py-16">
        <div className="grid min-h-[640px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex h-full flex-col justify-between pt-6 lg:col-span-6 lg:pt-8">
            <div>
              <span className="mb-4 inline-block text-[11px] font-bold tracking-[.2em] text-white/90">
                MULTI-SPECIALTY MEDICAL CLINIC
              </span>
              <h1 className="mb-8 text-4xl font-extrabold leading-[1.04] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
                {lines.map((line, index) => (
                  <span key={`${line}-${index}`} className="block">
                    {index === 1 && (
                      <span className="mr-3 inline-flex h-11 w-20 -translate-y-1 items-center justify-center overflow-hidden rounded-full border border-white/60 bg-white/40 p-1 align-middle">
                        <img
                          src={badge}
                          alt="Care"
                          className="h-full w-full rounded-full object-cover"
                        />
                      </span>
                    )}
                    {line}
                  </span>
                ))}
              </h1>
              <div className="mb-14 flex flex-wrap gap-3.5">
                <PrimaryButton href="#booking">
                  <CalendarDays className="h-3.5 w-3.5" />
                  BOOK AN APPOINTMENT
                </PrimaryButton>
                <SecondaryButton
                  href="#doctors"
                  className="border-white/70 bg-white/40 text-slate-900 shadow-sm backdrop-blur-sm hover:border-white/80 hover:bg-white/60"
                >
                  <Search className="h-3.5 w-3.5" />
                  FIND A DOCTOR
                </SecondaryButton>
              </div>
            </div>
            <p className="max-w-sm text-[13px] font-medium leading-relaxed text-white drop-shadow-md">
              {settings?.hero_subtext ||
                "From routine checkups to specialized treatment, Suvida Medix brings experienced physicians across multiple medical specialties together under one roof—making expert care easier, faster, and more connected."}
            </p>
          </div>
          <div className="flex h-full flex-col items-end justify-end gap-8 pb-12 pt-6 text-right lg:col-span-6 lg:pt-8">
            <div
              className="w-full max-w-[270px] rounded-[24px] border p-5 text-white backdrop-blur-md"
              style={{
                background: "rgba(255,255,255,0.18)",
                borderColor: "rgba(255,255,255,0.35)",
              }}
            >
              <div className="flex flex-col items-end gap-6 sm:gap-8">
                {stats.map(([value, label]) => (
                  <Stat key={label} value={value} label={label} />
                ))}
              </div>
            </div>
            <a
              href="#services"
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
      <div className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
        {value}
      </div>
      <div className="mt-1 text-xs font-medium text-white/80">{label}</div>
    </div>
  );
}
