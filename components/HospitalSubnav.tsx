"use client";

import { usePathname } from "next/navigation";

const sections = [
  ["Overview", "home"],
  ["Services", "services"],
  ["Specialties", "specialties"],
  ["About", "about"],
  ["Doctors", "doctors"],
  ["Booking", "booking"],
  ["Contact", "contact"],
];

export function HospitalSubnav() {
  const pathname = usePathname();
  if (pathname !== "/hospital") return null;
  return (
    <nav
      aria-label="Hospital sections"
      className="hospital-subnav sticky z-30 border-b border-white/70 bg-white/70 shadow-sm backdrop-blur-xl"
    >
      <div className="no-scrollbar mx-auto flex max-w-[1600px] gap-1 overflow-x-auto px-4 py-2 sm:justify-center sm:px-8">
        {sections.map(([label, id]) => (
          <a
            key={id}
            href={`/hospital#${id}`}
            className="shrink-0 rounded-full px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-[#0F9D8A]/10 hover:text-[#0F9D8A]"
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
