const optimizedAssets = new Set([
  "/images/hero-main.jpg",
  "/images/hero-doctors.png",
  "/images/about-team.jpg",
  "/images/features/comprehensive-care.jpg",
  "/images/features/collaborative-doctors.jpg",
  "/images/features/modern-diagnostics.jpg",
  "/images/features/convenient-scheduling.jpg",
]);

export function optimizedLocalImage(src: string) {
  if (!optimizedAssets.has(src)) return src;
  return src.replace(/\.(?:jpe?g|png)$/i, ".webp");
}
