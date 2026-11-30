import type { Doctor } from "@/lib/content";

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
