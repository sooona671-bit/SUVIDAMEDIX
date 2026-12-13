"use client";

import Image from "next/image";
import { useState } from "react";
import type { Doctor } from "@/lib/content";
import { doctorInitials, doctorSlug, formatDoctorName } from "@/lib/doctors";
import { optimizedLocalImage } from "@/lib/image-assets";

export function DoctorCard({
  doctor,
  index = 0,
  onBook,
}: {
  doctor: Doctor;
  index?: number;
  onBook?: (doctor: Doctor) => boolean;
}) {
  const [photoFailed, setPhotoFailed] = useState(!doctor.photo_url);
  const profileHref = `/doctors/${doctorSlug(doctor)}`;
  const bookingHref = `/hospital?doctorId=${encodeURIComponent(doctor.id)}#booking`;
  const description =
    doctor.about?.trim() || doctor.description?.trim() || "";
  const experience = doctor.experience_years
    ? `${doctor.experience_years}+ years`
    : "";
  const departmentLine = [doctor.department, experience]
    .filter(Boolean)
    .join(" · ");
  const displayName = formatDoctorName(doctor.name);

  return (
    <article
      className="group relative flex h-full min-h-[390px] flex-col items-center rounded-[24px] border border-[#EEF2F6] bg-[#F8FAFC] p-6 text-center transition-[transform,box-shadow] duration-[250ms] ease-out hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(15,23,42,0.10)] motion-reduce:transform-none motion-reduce:transition-none"
      style={{ animationDelay: `${Math.min(index, 6) * 90}ms` }}
    >
      <a
        href={profileHref}
        aria-label={`View ${displayName}'s profile`}
        className="absolute inset-0 z-0 rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F9D8A]"
      />
      <div className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center text-center">
        <div className="relative mb-4 h-28 w-28 shrink-0 overflow-hidden rounded-full bg-slate-200">
          {doctor.photo_url && !photoFailed ? (
            <Image
              src={optimizedLocalImage(doctor.photo_url)}
              alt={displayName}
              fill
              quality={90}
              sizes="112px"
              className="object-cover object-top"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-2xl font-semibold text-slate-500">
              {doctorInitials(doctor.name)}
            </div>
          )}
        </div>

        <h3 className="line-clamp-1 text-lg font-semibold leading-6 text-[var(--theme-text)]">
          {displayName}
        </h3>
        <p className="mt-1 line-clamp-1 min-h-5 w-full text-[13px] font-semibold leading-5 text-[#0F9D8A]">
          {doctor.title || doctor.department || "Medical specialist"}
        </p>
        <p className="mt-2 line-clamp-2 min-h-10 w-full text-[13px] leading-5 text-slate-500">
          {description || "Providing thoughtful, patient-centered care."}
        </p>
        {departmentLine && (
          <p className="mt-2 text-xs leading-4 text-slate-500">
            {departmentLine}
          </p>
        )}

        <div className="pointer-events-auto relative z-20 mt-auto w-full pt-5">
          <a
            href={bookingHref}
            onClick={(event) => {
              if (onBook?.(doctor)) event.preventDefault();
            }}
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#E5E9F0] bg-white px-4 text-[13px] font-medium text-[var(--theme-text)] transition-colors duration-200 hover:border-[var(--theme-primary)] hover:bg-[var(--theme-primary)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D8A] focus-visible:ring-offset-2"
          >
            Book Consultation
          </a>
          <a
            href={profileHref}
            className="mt-3 inline-block text-xs font-medium text-slate-500 transition-colors hover:text-[var(--theme-text)] hover:underline focus-visible:outline-none focus-visible:underline"
          >
            View profile
          </a>
        </div>
      </div>
    </article>
  );
}
