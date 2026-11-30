"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Doctor } from "@/lib/content";
import { doctorSlug } from "@/lib/doctors";

export function DoctorsDirectory({
  doctors,
  specialties,
}: {
  doctors: Doctor[];
  specialties: { name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const filtered = useMemo(
    () =>
      doctors.filter((doctor) => {
        const matchesQuery =
          `${doctor.name} ${doctor.title ?? ""} ${doctor.department ?? ""}`
            .toLowerCase()
            .includes(query.toLowerCase());
        return (
          matchesQuery && (!department || doctor.department === department)
        );
      }),
    [department, doctors, query],
  );
  return (
    <div>
      <div className="mb-8 grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[1fr_280px]">
        <label className="relative block">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search doctors by name"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-400"
          />
        </label>
        <label className="relative block">
          <SlidersHorizontal className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-400"
          >
            <option value="">All specialties</option>
            {specialties.map((specialty) => (
              <option key={specialty.name} value={specialty.name}>
                {specialty.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((doctor) => (
          <a
            key={doctor.id}
            href={`/doctors/${doctorSlug(doctor)}`}
            className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-teal-50 to-blue-100">
              {doctor.photo_url ? (
                <Image
                  src={doctor.photo_url}
                  alt={doctor.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-5xl font-bold text-teal-700">
                  {doctor.name
                    .replace(/^dr\.?\s+/i, "")
                    .split(/\s+/)
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </div>
              )}
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-950">
              {doctor.name}
            </h2>
            <p className="mt-1 text-sm font-semibold text-teal-600">
              {doctor.title && doctor.department && doctor.title !== doctor.department
                ? `${doctor.title} · ${doctor.department}`
                : doctor.title || doctor.department || "Medical specialist"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {doctor.experience_years
                ? `${doctor.experience_years}+ years of experience`
                : "View professional profile"}
            </p>
          </a>
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="rounded-2xl bg-slate-50 p-10 text-center text-sm text-slate-500">
          No doctors match your search.
        </p>
      )}
    </div>
  );
}
