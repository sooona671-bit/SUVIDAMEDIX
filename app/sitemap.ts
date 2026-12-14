import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://suvidamedix.com"
  ).replace(/\/+$/, "");
  const lastModified = new Date();
  return [
    "",
    "/medical-supplier",
    "/pharmacy",
    "/doctors",
    "/booking-status",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
