"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { HeroSlide, SiteSettings } from "@/lib/content";
import { PrimaryButton } from "@/components/ui/Buttons";

const AUTOPLAY_DELAY = 6000;

export function Hero({
  settings,
  slides,
}: {
  settings: SiteSettings | null;
  slides: HeroSlide[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [exitingSlide, setExitingSlide] = useState<HeroSlide | null>(null);
  const touchStartX = useRef<number | null>(null);
  const exitTimer = useRef<number | null>(null);

  const activeSlides = useMemo<HeroSlide[]>(() => {
    if (slides.length) return slides;
    return [
      {
        id: "site-settings-fallback",
        image_url: settings?.hero_image_url || "/images/hero-main.jpg",
        small_label: "YOUR FAMILY'S HEALTH PARTNER",
        headline: settings?.hero_headline || "CARE THAT\nFEELS LIKE\nFAMILY",
        subtext:
          settings?.hero_subtext ||
          "At Suvida Medix, every patient is treated like one of our own. Experienced doctors, honest advice and modern care, all under one roof and always close to home.",
        button_text: "BOOK AN APPOINTMENT",
        button_link: "/#booking",
        display_order: 0,
        is_active: true,
      },
    ];
  }, [settings, slides]);
  const currentIndex = activeIndex % activeSlides.length;
  const currentSlide = activeSlides[currentIndex];
  const stats = [
    [settings?.stat_1_value || "20K+", settings?.stat_1_label || "Patients Served Successfully"],
    [settings?.stat_2_value || "30+", settings?.stat_2_label || "Board-Certified Specialists"],
    [settings?.stat_3_value || "18", settings?.stat_3_label || "Medical Departments"],
    [settings?.stat_4_value || "4.9/5", settings?.stat_4_label || "Average Patient Satisfaction"],
  ];

  const goTo = useCallback(
    (index: number) => {
      const target = (index + activeSlides.length) % activeSlides.length;
      if (target === currentIndex) return;
      setExitingSlide(reducedMotion ? null : currentSlide);
      setActiveIndex(target);
      if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
      exitTimer.current = reducedMotion
        ? null
        : window.setTimeout(() => setExitingSlide(null), 350);
    },
    [activeSlides.length, currentIndex, currentSlide, reducedMotion],
  );
  const next = useCallback(
    () => goTo(currentIndex + 1),
    [currentIndex, goTo],
  );
  const previous = useCallback(
    () => goTo(currentIndex - 1),
    [currentIndex, goTo],
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || activeSlides.length < 2) return;
    const timer = window.setInterval(next, AUTOPLAY_DELAY);
    return () => window.clearInterval(timer);
  }, [activeSlides.length, next, paused, reducedMotion]);

  useEffect(
    () => () => {
      if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
    },
    [],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest("input, textarea, select, [contenteditable='true']")
    )
      return;
    event.preventDefault();
    if (event.key === "ArrowLeft") previous();
    else next();
  };

  return (
    <section
      id="home"
      tabIndex={0}
      aria-label="Suvida Medix featured care"
      aria-roledescription="carousel"
      className={`hero-slider relative isolate w-full overflow-hidden ${
        reducedMotion ? "hero-slider-reduced-motion" : ""
      }`}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
        setPaused(true);
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        const end = event.changedTouches[0]?.clientX;
        if (start !== null && end !== undefined && Math.abs(end - start) > 48) {
          if (end < start) next();
          else previous();
        }
        touchStartX.current = null;
        setPaused(false);
      }}
    >
      <div className="hero-slider-photos absolute inset-0" aria-hidden="true">
        {activeSlides.map((slide, index) => {
          const fallbackMobileImage =
            slide.id === "site-settings-fallback"
              ? settings?.hero_mobile_image_url
              : null;
          return (
            <div
              key={slide.id}
              className={`hero-slide-photo absolute inset-0 ${
                index === currentIndex ? "is-active" : ""
              }`}
              aria-hidden="true"
            >
              <Image
                src={slide.image_url}
                alt=""
                fill
                priority={index === 0}
                quality={90}
                sizes="100vw"
                className="hero-slide-image hero-slide-image-desktop object-cover"
              />
              {fallbackMobileImage && (
                <Image
                  src={fallbackMobileImage}
                  alt=""
                  fill
                  priority={index === 0}
                  quality={90}
                  sizes="100vw"
                  className="hero-slide-image hero-slide-image-mobile object-cover"
                />
              )}
              <div className="hero-slide-overlay absolute inset-0" />
            </div>
          );
        })}
      </div>

      <div className="hero-slider-inner relative z-10 mx-auto flex min-h-[560px] w-full max-w-[1600px] items-center px-[clamp(20px,5vw,80px)] py-24 md:min-h-[calc(100vh-72px)] md:py-28">
        {exitingSlide && (
          <div
            key={`exit-${exitingSlide.id}`}
            aria-hidden="true"
            className="hero-slide-exiting absolute left-[clamp(20px,5vw,80px)] right-[clamp(20px,5vw,80px)] top-1/2 z-0 mx-auto w-auto max-w-[920px] -translate-y-1/2 text-white"
          >
            <span className="block text-xs font-bold uppercase tracking-[0.24em] text-white/90 sm:text-sm">
              {exitingSlide.small_label}
            </span>
            <h2 className="mt-3 max-w-[900px] whitespace-pre-line text-[clamp(36px,5vw,80px)] font-extrabold leading-[1.02] tracking-tight text-white drop-shadow-lg">
              {exitingSlide.headline
                .split(/\r?\n|\|/)
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, index) => (
                  <span key={`${line}-${index}`} className="block">
                    {line}
                  </span>
                ))}
            </h2>
            {exitingSlide.subtext && (
              <p className="mt-6 inline-block max-w-[720px] rounded-[10px] bg-[#0B4A63] px-5 py-3.5 text-sm font-medium leading-relaxed text-white shadow-lg sm:px-6 sm:text-base">
                {exitingSlide.subtext}
              </p>
            )}
          </div>
        )}
        <div
          key={currentSlide.id}
          className="hero-slide-content relative z-10 w-full max-w-[920px] text-white"
        >
          <div className="hero-slide-logo hero-slide-enter flex items-center gap-4">
            <Image
              src="/images/logo-mark-trimmed.png"
              alt=""
              width={160}
              height={160}
              priority
              unoptimized
              className="h-[clamp(88px,9vw,160px)] w-[clamp(88px,9vw,160px)] object-contain drop-shadow-lg"
            />
            <span className="font-bold tracking-[0.16em] text-white drop-shadow-md text-[clamp(20px,2.4vw,36px)]">
              SUVIDAMEDIX
            </span>
          </div>
          <span className="hero-slide-label hero-slide-enter mt-7 block text-xs font-bold uppercase tracking-[0.24em] text-white/90 sm:text-sm">
            {currentSlide.small_label}
          </span>
          <h1 className="hero-slide-headline hero-slide-enter mt-3 max-w-[900px] whitespace-pre-line text-[clamp(36px,5vw,80px)] font-extrabold leading-[1.02] tracking-tight text-white drop-shadow-lg">
            {currentSlide.headline
              .split(/\r?\n|\|/)
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, index) => (
                <span key={`${line}-${index}`} className="block">
                  {line}
                </span>
              ))}
          </h1>
          {currentSlide.subtext && (
            <p className="hero-slide-tagline hero-slide-enter mt-6 inline-block max-w-[720px] rounded-[10px] bg-[#0B4A63] px-5 py-3.5 text-sm font-medium leading-relaxed text-white shadow-lg sm:px-6 sm:text-base">
              {currentSlide.subtext}
            </p>
          )}
          <div className="hero-slide-button hero-slide-enter mt-7">
            <PrimaryButton
              href={currentSlide.button_link || "/#booking"}
              className="min-h-[52px] px-7 text-sm font-bold tracking-wide"
            >
              {currentSlide.button_text || "BOOK AN APPOINTMENT"}
            </PrimaryButton>
          </div>

          <div className="hero-slide-controls hero-slide-enter mt-7 flex items-center gap-4">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={previous}
              className="hero-slide-arrow"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={next}
              className="hero-slide-arrow"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
            <div className="ml-1 flex items-center gap-2" role="group" aria-label="Choose slide">
              {activeSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === currentIndex ? "true" : undefined}
                  onClick={() => goTo(index)}
                  className={`hero-slide-dot ${index === currentIndex ? "is-active" : ""}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="hero-stats-glass absolute bottom-8 right-[clamp(20px,5vw,80px)] hidden w-[min(580px,45vw)] grid-cols-4 gap-4 rounded-[22px] border border-white/35 bg-white/15 p-5 text-center text-white shadow-xl backdrop-blur-xl md:grid">
          {stats.map(([value, label]) => (
            <div key={label} className="min-w-0">
              <div className="text-[clamp(24px,2.2vw,40px)] font-extrabold leading-none">
                {value}
              </div>
              <div className="mt-2 text-xs leading-snug text-white/85">{label}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="hero-slider-progress-track absolute bottom-0 left-0 z-20 h-[3px] w-full bg-white/20">
        <div
          key={`${currentIndex}-${paused}`}
          className={`hero-slider-progress ${paused ? "is-paused" : ""}`}
          style={{ animationDuration: `${AUTOPLAY_DELAY}ms` }}
        />
      </div>
    </section>
  );
}
