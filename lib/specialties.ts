import type { Specialty } from "@/lib/content";

const specialtyImages: Record<string, string> = {
  "internal medicine": "/images/specialties/internal-medicine.webp",
  "family medicine": "/images/specialties/family-medicine.webp",
  cardiology: "/images/specialties/cardiology.webp",
  orthopedics: "/images/specialties/orthopedics.webp",
  dermatology: "/images/specialties/dermatology.webp",
  pediatrics: "/images/specialties/pediatrics.webp",
  neurology: "/images/specialties/neurology.webp",
  "pathology & imaging": "/images/specialties/pathology-imaging.webp",
};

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

export function specialtyImage(
  specialty: Pick<Specialty, "image_url" | "name">,
) {
  return (
    specialty.image_url ||
    specialtyImages[specialty.name.trim().toLowerCase()] ||
    null
  );
}
