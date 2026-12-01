"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Doctor } from "@/lib/content";
import { DoctorCard } from "@/components/DoctorCard";
import { SecondaryButton } from "@/components/ui/Buttons";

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
  const [sectionVisible, setSectionVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSectionVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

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

  const handleBook = useCallback((doctor: Doctor) => {
    if (window.location.pathname !== "/") return false;
    window.history.pushState(
      null,
      "",
      `/?doctorId=${encodeURIComponent(doctor.id)}#booking`,
    );
    openBooking(doctor);
    return true;
  }, []);

  return (
    <section
      ref={sectionRef}
      id="doctors"
      className="relative isolate overflow-hidden bg-slate-50/70 py-20 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-32 -z-10 h-80 w-80 rounded-full bg-[#0F9D8A]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 -z-10 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl"
      />
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mx-auto mb-11 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#0F9D8A]">
            OUR DOCTORS
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--theme-text)] md:text-4xl">
            Meet Our Specialists
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
            Experienced, caring doctors who take the time to listen and
            explain, so you always feel at ease.
          </p>
          <div className="mt-5">
            <SecondaryButton href="/doctors" className="min-h-9 px-4 py-2 text-[10px]">
              View all doctors <ArrowRight className="h-3.5 w-3.5" />
            </SecondaryButton>
          </div>
          {hasSlider && (
            <div className="mt-5 flex justify-center gap-2">
              <button
                type="button"
                aria-label="Previous doctors"
                onClick={() => emblaApi?.scrollPrev()}
                className="rounded-full border border-white/80 bg-white/60 p-2.5 text-slate-700 shadow-sm backdrop-blur-md transition hover:bg-white/85"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next doctors"
                onClick={() => emblaApi?.scrollNext()}
                className="rounded-full border border-white/80 bg-white/60 p-2.5 text-slate-700 shadow-sm backdrop-blur-md transition hover:bg-white/85"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        {hasSlider ? (
          <>
            <div ref={emblaRef} className="overflow-hidden">
              <div className="-ml-5 flex touch-pan-y">
                {featured.map((doctor, index) => (
                  <div
                    key={doctor.id}
                    className={`min-w-0 flex-[0_0_86.95%] pl-5 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] ${
                      sectionVisible ? "doctor-card-reveal-visible" : ""
                    }`}
                  >
                    <DoctorCard
                      doctor={doctor}
                      index={index}
                      onBook={handleBook}
                    />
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
          <div className="flex flex-wrap justify-center gap-5">
            {featured.map((doctor, index) => (
              <div
                key={doctor.id}
                className={`w-[86.95%] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] ${
                  sectionVisible ? "doctor-card-reveal-visible" : ""
                }`}
              >
                <DoctorCard
                  doctor={doctor}
                  index={index}
                  onBook={handleBook}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
