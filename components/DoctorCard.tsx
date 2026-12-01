"use client";

import Image from "next/image";
import { CalendarDays, Clock3, Languages } from "lucide-react";
import { useState } from "react";
import type { Doctor } from "@/lib/content";
import { doctorSlug } from "@/lib/doctors";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { optimizedLocalImage } from "@/lib/image-assets";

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

export function DoctorCard({
  doctor,
  index = 0,
  onBook,
}: {
  doctor: Doctor;
  index?: number;
  onBook?: (doctor: Doctor) => boolean;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const profileHref = `/doctors/${doctorSlug(doctor)}`;
  const bookingHref = `/?doctorId=${encodeURIComponent(doctor.id)}#booking`;
  const description =
    doctor.about?.trim() || doctor.description?.trim() || "";
  const experience = doctor.experience_years
    ? `${doctor.experience_years}+ years`
    : "";
  const departmentLine = [doctor.department, experience]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className="doctor-card-reveal group relative flex h-full min-h-[500px] flex-col overflow-hidden rounded-[28px] border border-white/80 bg-white/55 p-5 shadow-[0_20px_55px_rgba(15,23,42,0.10)] backdrop-blur-xl transition-[transform,box-shadow,border-color] duration-300 ease-out before:pointer-events-none before:absolute before:inset-x-5 before:top-0 before:z-10 before:h-px before:bg-white/95 before:content-[''] hover:-translate-y-1 hover:border-white hover:shadow-[0_28px_70px_rgba(15,23,42,0.16)] motion-reduce:transform-none motion-reduce:transition-none"
      style={{ animationDelay: `${Math.min(index, 6) * 90}ms` }}
    >
      <a
        href={profileHref}
        aria-label={`View ${doctor.name}'s profile`}
        className="absolute inset-0 z-[1] rounded-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F9D8A]"
      />
      <div className="pointer-events-none relative z-10 flex h-full flex-col items-center text-center">
        <div className="relative mb-4 h-32 w-32 shrink-0 rounded-full p-[3px] ring-1 ring-[#0F9D8A]/25 transition-all duration-300 ease-out group-hover:ring-4 group-hover:ring-[#0F9D8A]/25">
          <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#0F9D8A]/15 to-white shadow-[0_0_22px_rgba(15,157,138,0.18)]">
            {doctor.photo_url && !photoFailed ? (
              <Image
                src={optimizedLocalImage(doctor.photo_url)}
                alt={doctor.name}
                fill
                quality={90}
                sizes="(max-width: 768px) 112px, 128px"
                className="object-cover object-[center_30%] transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-3xl font-bold tracking-wide text-[#0F9D8A]">
                {initials(doctor.name)}
              </div>
            )}
          </div>
          <span
            className={`absolute -bottom-1 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/90 px-2.5 py-1 text-[10px] font-semibold shadow-sm backdrop-blur-xl ${
              doctor.is_available === false
                ? "bg-white/75 text-slate-500"
                : "bg-white/80 text-slate-700"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                doctor.is_available === false
                  ? "bg-slate-400"
                  : "bg-[#0F9D8A]"
              }`}
            />
            {doctor.is_available === false ? "On leave" : "Available"}
          </span>
        </div>

        <h3 className="line-clamp-1 text-xl font-bold tracking-tight text-[var(--theme-text)]">
          {doctor.name}
        </h3>
        <p className="mt-1 line-clamp-1 min-h-5 text-sm font-semibold text-[#0F9D8A]">
          {doctor.title || doctor.department || "Medical specialist"}
        </p>
        <p className="mt-1 min-h-4 text-xs text-slate-500">
          {departmentLine || "Suvida Medix"}
        </p>
        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
          {description || "Providing thoughtful, patient-centered care."}
        </p>

        <div className="my-4 h-px w-full bg-slate-200/75" />
        <div className="flex h-7 min-h-7 flex-nowrap justify-center gap-2 overflow-hidden">
          {doctor.available_days?.trim() && (
            <span className="inline-flex max-w-[48%] items-center gap-1.5 overflow-hidden rounded-full border border-white/80 bg-white/55 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-md">
              <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#0F9D8A]" />
              <span className="truncate">{doctor.available_days}</span>
            </span>
          )}
          {doctor.languages?.trim() && (
            <span className="inline-flex max-w-[48%] items-center gap-1.5 overflow-hidden rounded-full border border-white/80 bg-white/55 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-md">
              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0F9D8A]" />
              <span className="truncate">{doctor.languages}</span>
            </span>
          )}
        </div>

        <div className="pointer-events-auto relative z-20 mt-auto grid w-full grid-cols-2 gap-2 pt-5">
          <SecondaryButton
            href={profileHref}
            className="min-w-0 whitespace-nowrap px-2.5 text-[10px] tracking-wide"
          >
            VIEW PROFILE
          </SecondaryButton>
          <PrimaryButton
            href={bookingHref}
            onClick={
              onBook
                ? (event) => {
                    event.preventDefault();
                    if (onBook(doctor)) event.preventDefault();
                  }
                : undefined
            }
            className="min-w-0 whitespace-nowrap px-2.5 text-[10px] tracking-wide"
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            BOOK
          </PrimaryButton>
        </div>
      </div>
    </article>
  );
}
