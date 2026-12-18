"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Doctor } from "@/lib/content";
import { DoctorCard } from "@/components/DoctorCard";
import { LogoWatermark } from "@/components/ui/LogoWatermark";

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
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: hasSlider, align: "start", duration: 35, skipSnaps: false },
    [],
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
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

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
      className="relative isolate overflow-clip bg-white py-20 md:py-24"
    >
      <LogoWatermark side="right" />
      <div className="relative z-[1] mx-auto max-w-[1100px] px-6">
        <div className="mx-auto mb-11 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-slate-500">
            OUR DOCTORS
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--theme-text)] md:text-[40px]">
            Meet Our Leading Physicians
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Experienced, caring doctors who take the time to listen and explain.
          </p>
        </div>

        {hasSlider ? (
          <>
            <div className="relative">
              <button
                type="button"
                aria-label="Previous doctors"
                onClick={() => emblaApi?.scrollPrev()}
                className="absolute -left-2 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E9F0] bg-white text-slate-600 transition hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D8A] sm:-left-4 lg:-left-5"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div ref={emblaRef} className="overflow-hidden">
                <div className="flex gap-7">
                  {featured.map((doctor, index) => (
                    <div
                      key={doctor.id}
                      className={`doctor-carousel-slide doctor-card-reveal min-w-0 ${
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
              <button
                type="button"
                aria-label="Next doctors"
                onClick={() => emblaApi?.scrollNext()}
                className="absolute -right-2 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E9F0] bg-white text-slate-600 transition hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D8A] sm:-right-4 lg:-right-5"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div
              className="mt-6 flex justify-center gap-2"
              aria-label="Doctor slides"
            >
              {scrollSnaps.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Go to doctor slide ${index + 1}`}
                  aria-current={selectedIndex === index}
                  onClick={() => emblaApi?.scrollTo(index)}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    selectedIndex === index ? "bg-slate-600" : "bg-slate-300"
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap justify-center gap-7">
            {featured.map((doctor, index) => (
              <div
                key={doctor.id}
                className={`doctor-card-slot doctor-card-reveal min-w-0 ${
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

        <div className="mt-7 text-center">
          <a
            href="/doctors"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition-colors hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:underline"
          >
            View all doctors <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
