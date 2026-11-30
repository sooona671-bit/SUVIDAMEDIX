"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, CalendarDays, UserRound } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { MouseEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Doctor } from "@/lib/content";
import { doctorSlug } from "@/lib/doctors";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

function initials(name: string) {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return (
    parts.length > 1
      ? `${parts[0][0]}${parts.at(-1)?.[0]}`
      : parts[0]?.[0] || "SM"
  ).toUpperCase();
}

function DoctorPhoto({ doctor }: { doctor: Doctor }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-teal-50 to-blue-100">
      {doctor.photo_url && !failed ? (
        <Image
          src={doctor.photo_url}
          alt={doctor.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-105"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-teal-700">
          <UserRound className="h-12 w-12" strokeWidth={1.4} />
          <span className="text-2xl font-bold">{initials(doctor.name)}</span>
        </div>
      )}
    </div>
  );
}

function openBooking(doctor: Doctor) {
  window.dispatchEvent(
    new CustomEvent("booking:prefill-specialty", {
      detail: {
        department: doctor.department ?? "",
        doctorId: doctor.id,
      },
    }),
  );
}

export function Doctors({ doctors }: { doctors: Doctor[] }) {
  const featured = [...doctors].sort(
    (a, b) =>
      Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) ||
      a.display_order - b.display_order,
  );
  const hasSlider = featured.length > 3;
  const autoplay = useMemo(
    () =>
      Autoplay({
        delay: 4000,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    [],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: hasSlider, align: "start", duration: 35, skipSnaps: false },
    hasSlider ? [autoplay] : [],
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    const pauseWhileDragging = () => autoplay.stop();
    const resumeAfterDragging = () => autoplay.play();
    emblaApi.on("pointerDown", pauseWhileDragging);
    emblaApi.on("settle", resumeAfterDragging);
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const handleVisibility = () => {
      if (document.hidden || prefersReducedMotion) autoplay.stop();
      else autoplay.play();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    if (prefersReducedMotion) autoplay.stop();
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
      emblaApi.off("pointerDown", pauseWhileDragging);
      emblaApi.off("settle", resumeAfterDragging);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [autoplay, emblaApi, onSelect]);

  const card = (doctor: Doctor, index: number) => (
    <article
      key={doctor.id}
      className={`group min-w-0 snap-start rounded-3xl border border-slate-100 bg-slate-50/70 p-4 transition-[transform,opacity,box-shadow] duration-700 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none ${hasSlider && selectedIndex !== index ? "scale-[0.96] opacity-90" : "scale-100 opacity-100"}`}
    >
      <DoctorPhoto doctor={doctor} />
      <div className="p-3 text-left">
        <h3 className="text-lg font-bold text-slate-900">{doctor.name}</h3>
        <p className="mt-1 text-xs font-semibold text-[var(--theme-muted)]">
          {doctor.title || doctor.department || "Medical specialist"}
        </p>
        {doctor.experience_years ? (
          <p className="mt-2 text-xs text-slate-500">
            {doctor.experience_years}+ years of experience
          </p>
        ) : null}
        <div className="mt-5 flex gap-2">
          <SecondaryButton href={`/doctors/${doctorSlug(doctor)}`} className="flex-1 px-3">
            View Profile
          </SecondaryButton>
          <PrimaryButton
            href={`/?doctorId=${encodeURIComponent(doctor.id)}#booking`}
            onClick={(event: MouseEvent<HTMLAnchorElement>) => {
              if (window.location.pathname !== "/") return;
              event.preventDefault();
              window.history.pushState(
                null,
                "",
                `/?doctorId=${encodeURIComponent(doctor.id)}#booking`,
              );
              openBooking(doctor);
            }}
            className="flex-1 gap-1 px-3"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Book Consultation
          </PrimaryButton>
        </div>
      </div>
    </article>
  );

  return (
    <section id="doctors" className="bg-white py-24">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Board-certified faculty
            </span>
            <h2 className="mt-2 text-3xl font-bold text-slate-950 md:text-4xl">
              Meet Our Leading Physicians
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Trained at the world&apos;s most distinguished medical
              institutions, providing patient-centric, empathetic care.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/doctors"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--theme-text)]"
            >
              View all doctors <ArrowRight className="h-4 w-4" />
            </a>
            {hasSlider && (
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous doctors"
                  onClick={() => emblaApi?.scrollPrev()}
                  className="rounded-full border border-slate-200 p-3 text-slate-700 transition hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next doctors"
                  onClick={() => emblaApi?.scrollNext()}
                  className="rounded-full border border-slate-200 p-3 text-slate-700 transition hover:bg-slate-50"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
        {hasSlider ? (
          <>
            <div ref={emblaRef} className="overflow-hidden">
              <div className="-ml-6 flex touch-pan-y">
                {featured.map((doctor, index) => (
                  <div
                    key={doctor.id}
                    className="min-w-0 flex-[0_0_86.95%] pl-6 sm:flex-[0_0_calc(50%)] lg:flex-[0_0_calc(33.333%)]"
                  >
                    {card(doctor, index)}
                  </div>
                ))}
              </div>
            </div>
            <div
              className="mt-7 flex justify-center gap-2"
              aria-label="Doctor slides"
            >
              {scrollSnaps.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Go to doctor slide ${index + 1}`}
                  onClick={() => emblaApi?.scrollTo(index)}
                  className={`h-2 rounded-full bg-[var(--theme-primary)] transition-all duration-500 ${selectedIndex === index ? "w-8" : "w-2 opacity-30"}`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap justify-center gap-6">
            {featured.map((doctor, index) => (
              <div
                key={doctor.id}
                className="w-full sm:max-w-[calc(50%-12px)] lg:max-w-[calc(33.333%-16px)]"
              >
                {card(doctor, index)}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
