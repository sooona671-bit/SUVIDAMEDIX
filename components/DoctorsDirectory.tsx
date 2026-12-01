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
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-28 -z-10 h-72 w-72 rounded-full bg-[#0F9D8A]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-72 w-72 rounded-full bg-sky-200/35 blur-3xl"
      />
      <div className="relative">
        <div className="mb-8 grid gap-3 rounded-2xl border border-white/80 bg-white/55 p-4 shadow-sm backdrop-blur-xl md:grid-cols-[1fr_280px]">
          <label className="relative block">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search doctors by name"
              className="w-full rounded-xl border border-white/80 bg-white/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
            />
          </label>
          <label className="relative block">
            <SlidersHorizontal className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="w-full appearance-none rounded-xl border border-white/80 bg-white/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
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
          className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((doctor, index) => (
            <div
              key={doctor.id}
              className={cardsVisible ? "doctor-card-reveal-visible" : ""}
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
    </div>
  );
}
