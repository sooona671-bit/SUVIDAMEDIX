const optimizedAssets = new Set([
  "/images/hero-main.jpg",
  "/images/hero-doctors.png",
  "/images/about-team.jpg",
  "/images/features/comprehensive-care.jpg",
  "/images/features/collaborative-doctors.jpg",
  "/images/features/modern-diagnostics.jpg",
  "/images/features/convenient-scheduling.jpg",
  "/images/specialties/internal-medicine.jpg",
  "/images/specialties/family-medicine.jpg",
  "/images/specialties/cardiology.jpg",
  "/images/specialties/orthopedics.jpg",
  "/images/specialties/dermatology.jpg",
  "/images/specialties/pediatrics.jpg",
  "/images/specialties/neurology.jpg",
  "/images/specialties/pathology-imaging.jpg",
]);

export function optimizedLocalImage(src: string) {
  if (!optimizedAssets.has(src)) return src;
  return src.replace(/\.(?:jpe?g|png)$/i, ".webp");
}
