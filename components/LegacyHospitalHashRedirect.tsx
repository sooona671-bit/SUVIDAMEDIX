"use client";

import { useEffect } from "react";

const hospitalAnchors = new Set([
  "home",
  "services",
  "specialties",
  "about",
  "doctors",
  "booking",
  "locations",
  "contact",
]);

export function LegacyHospitalHashRedirect() {
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hospitalAnchors.has(hash)) return;
    window.location.replace(
      `/hospital${window.location.search}${window.location.hash}`,
    );
  }, []);
  return null;
}
