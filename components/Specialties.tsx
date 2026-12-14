"use client";

import Image from "next/image";
import { ArrowRight, CalendarDays, Search } from "lucide-react";
import { useState } from "react";
import { Specialty } from "@/lib/content";
import { getSpecialtyIcon } from "@/lib/specialty-icons";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { optimizedLocalImage } from "@/lib/image-assets";

const defaultImages: Record<string, string> = {
  "internal medicine": "/images/specialties/internal-medicine.jpg",
  "family medicine": "/images/specialties/family-medicine.jpg",
  cardiology: "/images/specialties/cardiology.jpg",
  orthopedics: "/images/specialties/orthopedics.jpg",
  dermatology: "/images/specialties/dermatology.jpg",
  pediatrics: "/images/specialties/pediatrics.jpg",
  neurology: "/images/specialties/neurology.jpg",
  "pathology & imaging": "/images/specialties/pathology-imaging.jpg",
};

function SpecialtyImage({ specialty }: { specialty: Specialty }) {
  const [failed, setFailed] = useState(false);
  const Icon = getSpecialtyIcon(specialty.icon);
  const image =
    defaultImages[specialty.name.trim().toLowerCase()] ||
    specialty.image_url;
  const optimizedImage = image
    ? defaultImages[specialty.name.trim().toLowerCase()]
      ? image
      : optimizedLocalImage(image)
    : null;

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
      sizes="(max-width: 768px) 100vw, 25vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export function Specialties({ specialties }: { specialties: Specialty[] }) {
  return (
    <section
      id="specialties"
      className="relative bg-white py-16 md:py-20 lg:py-24"
    >
      <div className="relative mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
        <div className="specialties-glass-section about-glass-section relative isolate overflow-hidden rounded-[32px] p-5 sm:p-7 md:p-10">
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
          <div className="relative z-[1]">
            <div className="mb-10 flex flex-col justify-between gap-7 lg:mb-12 lg:flex-row lg:items-end">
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
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 md:text-base">
                  Access experienced physicians across a wide range of disciplines
                  without the hassle of coordinating between multiple providers.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <PrimaryButton href="/#booking" className="hero-fixed-primary">
                  <CalendarDays className="h-4 w-4" />
                  Book an Appointment
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
                <SecondaryButton href="/#doctors">
                  <Search className="h-4 w-4" />
                  Find a Doctor
                </SecondaryButton>
              </div>
            </div>

            <div className="specialties-glass-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {specialties.map((specialty) => (
                <article
                  key={specialty.id}
                  className="specialty-glass-card about-glass-card flex h-full flex-col rounded-[24px]"
                >
                  <div className="specialty-glass-photo relative mx-2 mt-2 aspect-[16/10] overflow-hidden rounded-[18px]">
                    <SpecialtyImage specialty={specialty} />
                  </div>
                  <div className="specialty-glass-text flex min-h-[88px] flex-1 flex-col justify-center px-4 py-4">
                    <h3 className="text-base font-semibold leading-snug text-[#0B1B33]">
                      {specialty.name}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#3F4B5F]">
                      {specialty.subtitle || "Specialist care"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
