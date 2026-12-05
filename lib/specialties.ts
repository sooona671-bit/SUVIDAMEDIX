import type { Specialty } from "@/lib/content";

export function specialtySlug(
  specialty: Pick<Specialty, "slug" | "name">,
) {
  return (
    specialty.slug ||
    specialty.name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
}
