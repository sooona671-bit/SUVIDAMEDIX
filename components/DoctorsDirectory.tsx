"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Doctor } from "@/lib/content";
import { DoctorCard } from "@/components/DoctorCard";

export function DoctorsDirectory({
  doctors,
  specialties,
}: {
  doctors: Doctor[];
  specialties: { name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [cardsVisible, setCardsVisible] = useState(false);
  const cardsRef = useRef<HTMLDivElement>(null);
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
      }).sort(
        (a, b) =>
          Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) ||
          a.display_order - b.display_order,
      ),
    [department, doctors, query],
  );
  useEffect(() => {
    const element = cardsRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCardsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="mx-auto max-w-[1100px]">
        <div className="mb-8 grid gap-3 md:grid-cols-[1fr_280px]">
          <label className="relative block">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search doctors by name"
              className="w-full rounded-xl border border-[#E5E9F0] bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#0F9D8A]/50 focus:ring-2 focus:ring-[#0F9D8A]/10"
            />
          </label>
          <label className="relative block">
            <SlidersHorizontal className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="w-full appearance-none rounded-xl border border-[#E5E9F0] bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#0F9D8A]/50 focus:ring-2 focus:ring-[#0F9D8A]/10"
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
        <div
          ref={cardsRef}
          className="flex flex-wrap items-stretch justify-center gap-7"
        >
          {filtered.map((doctor, index) => (
            <div
              key={doctor.id}
              className={`doctor-card-slot doctor-card-reveal min-w-0 ${
                cardsVisible ? "doctor-card-reveal-visible" : ""
              }`}
            >
              <DoctorCard doctor={doctor} index={index} />
            </div>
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
