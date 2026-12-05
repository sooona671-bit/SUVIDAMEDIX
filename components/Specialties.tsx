"use client";

import Image from "next/image";
import { ArrowRight, CalendarDays, Search } from "lucide-react";
import { useState } from "react";
import { Specialty } from "@/lib/content";
import { getSpecialtyIcon } from "@/lib/specialty-icons";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { optimizedLocalImage } from "@/lib/image-assets";

const defaultImages: Record<string, string> = {
  "internal medicine": "/images/specialties/internal-medicine.webp",
  "family medicine": "/images/specialties/family-medicine.webp",
  cardiology: "/images/specialties/cardiology.webp",
  orthopedics: "/images/specialties/orthopedics.webp",
  dermatology: "/images/specialties/dermatology.webp",
  pediatrics: "/images/specialties/pediatrics.webp",
  neurology: "/images/specialties/neurology.webp",
  "pathology & imaging": "/images/specialties/pathology-imaging.webp",
};

function SpecialtyImage({ specialty }: { specialty: Specialty }) {
  const [failed, setFailed] = useState(false);
  const Icon = getSpecialtyIcon(specialty.icon);
  const image =
    specialty.image_url || defaultImages[specialty.name.toLowerCase()];
  const optimizedImage = image ? optimizedLocalImage(image) : null;

  if (!optimizedImage || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-100 via-sky-50 to-blue-200 text-blue-700">
        <Icon className="h-14 w-14" strokeWidth={1.4} />
      </div>
    );
  }

  return (
    <Image
      src={optimizedImage}
      alt={specialty.name}
      fill
      quality={90}
      sizes="(max-width: 640px) calc(100vw - 3rem), (max-width: 768px) calc(50vw - 1.5rem), 25vw"
      className="object-cover transition duration-500 group-hover:scale-[1.04]"
      onError={() => setFailed(true)}
    />
  );
}

export function Specialties({ specialties }: { specialties: Specialty[] }) {
  const chooseSpecialty = (name: string) => {
    window.dispatchEvent(
      new CustomEvent("booking:prefill-specialty", { detail: name }),
    );
  };

  return (
    <section
      id="specialties"
      className="relative overflow-hidden bg-slate-50 py-20 md:py-24"
    >
      <div className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[650px] rounded-full bg-white/80 blur-3xl" />
      <div className="relative mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
        <div className="mb-12 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div>
            <div className="mb-4 flex items-center gap-4 text-sm font-semibold uppercase tracking-wide text-[var(--theme-muted)]">
              <span>Our specialties</span>
              <span className="h-px w-14 bg-[var(--theme-muted)]" />
            </div>
            <h2 className="text-3xl font-bold leading-[1.08] tracking-tight text-[var(--theme-text)] md:text-5xl">
              Expert care across
              <br />
              Every major specialty
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-500 md:text-base">
              Access experienced physicians across a wide range of disciplines
              without the hassle of coordinating between multiple providers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <PrimaryButton href="/#booking">
              <CalendarDays className="h-4 w-4" />
              Book an Appointment
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
            <SecondaryButton
              href="/#doctors"
            >
              <Search className="h-4 w-4" />
              Find a Doctor
            </SecondaryButton>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {specialties.map((specialty) => (
            <button
              type="button"
              key={specialty.id}
              onClick={() => chooseSpecialty(specialty.name)}
              className="group overflow-hidden rounded-[20px] bg-white text-left shadow-[0_8px_28px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(15,23,42,0.14)]"
            >
              <div className="relative aspect-[2.35] overflow-hidden">
                <SpecialtyImage specialty={specialty} />
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div>
                  <h3 className="text-base font-bold text-[var(--theme-text)]">
                    {specialty.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {specialty.subtitle || "Specialist care"}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[var(--theme-text)] transition group-hover:bg-[var(--theme-primary)] group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
