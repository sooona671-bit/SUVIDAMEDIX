"use client";

import { ArrowRight, Hospital, Package, Pill } from "lucide-react";
import { usePathname } from "next/navigation";
import type { GroupDivision } from "@/lib/content";

const divisionDefaults = [
  {
    id: "hospital",
    title: "Hospital",
    link: "/hospital",
    description: "Quality care with modern facilities",
    Icon: Hospital,
  },
  {
    id: "medical-supplier",
    title: "Medical Supplier",
    link: "/medical-supplier",
    description: "Reliable medical equipment supply",
    Icon: Package,
  },
  {
    id: "pharmacy",
    title: "Pharmacy",
    link: "/pharmacy",
    description: "Genuine medicines and services",
    Icon: Pill,
  },
] as const;

const legacyDescriptions: Record<string, string> = {
  hospital: "Compassionate, coordinated care for your whole family.",
  "medical-supplier":
    "Reliable medical supplies for healthcare professionals.",
  pharmacy: "A welcoming destination for everyday pharmacy needs.",
};
const legacyTitles: Record<string, string> = {
  hospital: "Suvida Medix Hospital",
};

export function DivisionCards({
  divisions,
  className = "",
  hideDivision,
}: {
  divisions: GroupDivision[];
  className?: string;
  hideDivision?: GroupDivision["id"];
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Suvida Medix divisions"
      className={`division-cards ${hideDivision ? "division-cards-two" : ""} ${className}`}
    >
      {divisionDefaults
        .filter((defaults) => defaults.id !== hideDivision)
        .map((defaults) => {
        const division = divisions.find((item) => item.id === defaults.id);
        const title =
          !division?.title || division.title === legacyTitles[defaults.id]
            ? defaults.title
            : division.title;
        const href = division?.link || defaults.link;
        const description =
          !division?.description ||
          division.description === legacyDescriptions[defaults.id]
            ? defaults.description
            : division.description;
        const Icon = defaults.Icon;
        const isActive = pathname === href || pathname === defaults.link;
        return (
          <a
            key={defaults.id}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`division-card ${isActive ? "is-active" : ""}`}
          >
            <span className="division-card-icon">
              <Icon aria-hidden="true" />
            </span>
            <span className="division-card-content">
              <span className="division-card-title">{title}</span>
              <span className="division-card-description">{description}</span>
            </span>
            <span className="division-card-link" aria-hidden="true">
              <ArrowRight />
            </span>
            <span className="sr-only">
              Learn more about {title}
            </span>
          </a>
        );
        })}
    </nav>
  );
}
