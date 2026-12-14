"use client";

import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { FeatureCard, SiteSettings } from "@/lib/content";
import Image from "next/image";
import { optimizedLocalImage } from "@/lib/image-assets";

const fallbackCards: FeatureCard[] = [
  {
    id: "comprehensive-care",
    title: "Comprehensive Care",
    description:
      "From preventive medicine to advanced specialist consultations.",
    image_url: "/images/features/comprehensive-care.jpg",
    link: "#specialties",
    display_order: 0,
    is_active: true,
  },
  {
    id: "collaborative-doctors",
    title: "Collaborative Doctors",
    description: "Specialists work together to build complete treatment plans.",
    image_url: "/images/features/collaborative-doctors.jpg",
    link: "#doctors",
    display_order: 1,
    is_active: true,
  },
  {
    id: "modern-diagnostics",
    title: "Modern Diagnostics",
    description:
      "Fast laboratory testing and digital imaging with quick reporting.",
    image_url: "/images/features/modern-diagnostics.webp",
    link: "#booking",
    display_order: 2,
    is_active: true,
  },
  {
    id: "convenient-scheduling",
    title: "Convenient Scheduling",
    description:
      "Book online, choose your physician, and manage appointments easily.",
    image_url: "/images/features/convenient-scheduling.jpg",
    link: "#booking",
    display_order: 3,
    is_active: true,
  },
];

const iconFor = (title: string) => {
  if (title.toLowerCase().includes("diagnostic")) return FlaskConical;
  if (title.toLowerCase().includes("doctor")) return UsersRound;
  if (title.toLowerCase().includes("schedul")) return CalendarDays;
  return Stethoscope;
};
const featureHref = (link: string | null | undefined) => {
  if (!link) return "/#booking";
  if (link.startsWith("#")) return `/${link}`;
  if (link === "/hospital") return "/";
  if (link.startsWith("/hospital#")) return link.slice("/hospital".length);
  return link;
};

function FeatureImage({ title, src }: { title: string; src: string | null }) {
  const isDiagnostic = title.toLowerCase().includes("diagnostic");
  const fallbackSrc = isDiagnostic
    ? "/images/features/modern-diagnostics.webp"
    : null;
  const [usingFallback, setUsingFallback] = useState(!src);
  const [failed, setFailed] = useState(false);
  const imageSrc = usingFallback
    ? fallbackSrc
    : src
      ? optimizedLocalImage(src)
      : null;
  const Icon = iconFor(title);
  useEffect(() => {
    setUsingFallback(!src);
    setFailed(false);
  }, [src]);
  if (failed || !imageSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-100 via-sky-100 to-blue-200 text-center">
        <div>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/80 text-teal-700 shadow-sm">
            <Icon className="h-8 w-8" />
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-600">{title}</p>
        </div>
      </div>
    );
  }
  return (
    <Image
      src={imageSrc}
      alt={title}
      fill
      quality={90}
      sizes="(max-width: 768px) 85vw, 25vw"
      onError={() => {
        if (fallbackSrc && imageSrc !== fallbackSrc) {
          setUsingFallback(true);
          return;
        }
        setFailed(true);
      }}
      className="object-cover transition duration-500 group-hover:scale-[1.04]"
      style={{ objectPosition: "center top" }}
    />
  );
}

export function Features({
  settings,
  cards,
}: {
  settings: SiteSettings | null;
  cards?: FeatureCard[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<number | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const items = useMemo(() => (cards?.length ? cards : fallbackCards), [cards]);
  const heading =
    settings?.features_heading ||
    "Everything you need for\nBetter health—in one place.";
  const subtext =
    settings?.features_subtext ||
    "Healthcare shouldn’t require visiting multiple clinics, repeating your medical history, or waiting weeks for answers. Suvida connects specialists, diagnostics, and follow-up care into one coordinated experience.";

  const updateBounds = () => {
    const element = ref.current;
    if (!element) return;
    setAtStart(element.scrollLeft <= 1);
    setAtEnd(
      element.scrollLeft + element.clientWidth >= element.scrollWidth - 1,
    );
  };
  useEffect(() => {
    updateBounds();
    window.addEventListener("resize", updateBounds);
    return () => window.removeEventListener("resize", updateBounds);
  }, [items.length]);
  const move = (direction: -1 | 1) => {
    const card = ref.current?.querySelector<HTMLElement>("[data-feature-card]");
    if (card)
      ref.current?.scrollBy({
        left: direction * (card.offsetWidth + 20),
        behavior: "smooth",
      });
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerStart.current === null) return;
    const distance = event.clientX - pointerStart.current;
    if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1);
    pointerStart.current = null;
  };
  const lines = heading.split(/\r?\n/);

  return (
    <section id="services" className="bg-white py-24">
      <div className="mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 md:text-4xl lg:text-[42px]">
              {lines.map((line, index) => (
                <span key={`${line}-${index}`} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
              {subtext}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              aria-label="Previous"
              disabled={atStart}
              onClick={() => move(-1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              aria-label="Next"
              disabled={atEnd}
              onClick={() => move(1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div
          ref={ref}
          onScroll={updateBounds}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-2"
        >
          {items.map((card) => {
            const modernDiagnostics = card.title
              .toLowerCase()
              .includes("diagnostic");
            return (
              <a
                key={card.id}
                href={featureHref(card.link)}
                onClick={() => {
                  if (modernDiagnostics)
                    window.dispatchEvent(
                      new CustomEvent("booking:prefill-specialty", {
                        detail: "Pathology & Imaging",
                      }),
                    );
                }}
                data-feature-card
                className="group relative h-[440px] min-w-[83.333%] snap-start overflow-hidden rounded-2xl bg-slate-100 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-w-[calc(50%-10px)] lg:min-w-[calc(25%-15px)]"
              >
                <FeatureImage title={card.title} src={card.image_url} />
                <div className="card-gradient-overlay absolute inset-0 flex flex-col justify-end p-6 text-white">
                  <h3 className="mb-2 text-xl font-bold tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-white/80">
                    {card.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold opacity-0 transition group-hover:opacity-100">
                    Learn more <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
