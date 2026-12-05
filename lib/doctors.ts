import type { Doctor } from "@/lib/content";

const preservedNameParts = new Map([
  ["md", "MD"],
  ["do", "DO"],
  ["facc", "FACC"],
  ["facp", "FACP"],
  ["phd", "PhD"],
  ["mbbs", "MBBS"],
  ["ms", "MS"],
  ["frcp", "FRCP"],
  ["nmc", "NMC"],
]);

export function formatDoctorName(value: string) {
  const name = value.trim().replace(/\s+/g, " ");
  if (!name) return "";
  const hasDoctorPrefix = /^dr\.?(?:\s|$)/i.test(name) || /^dr\.(?=\S)/i.test(name);
  const remaining = hasDoctorPrefix ? name.replace(/^dr\.?\s*/i, "") : name;
  const formatted = remaining
    .split(/(\s+|[-'])/)
    .map((part) => {
      if (/^\s+$|^[-']$/.test(part)) return part;
      const match = part.match(/^([A-Za-z]+)([.,]*)$/);
      const preserved = match
        ? preservedNameParts.get(match[1].toLowerCase())
        : undefined;
      if (preserved && match) return `${preserved}${match[2]}`;
      return `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`;
    })
    .join("");
  return hasDoctorPrefix ? `Dr. ${formatted}` : formatted;
}

export function doctorInitials(name: string) {
  const normalized = formatDoctorName(name).replace(/^Dr\.\s*/i, "");
  const parts = normalized.split(/\s+/).filter(Boolean);
  return (
    parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : parts[0]?.[0] || "?"
  ).toUpperCase();
}

export function doctorSlug(doctor: Pick<Doctor, "slug" | "name">) {
  return (
    doctor.slug ||
    doctor.name
      .toLowerCase()
      .replace(/^dr\.?\s+/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
}
