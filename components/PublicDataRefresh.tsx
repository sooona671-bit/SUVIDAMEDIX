"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const DOCTORS_UPDATED_KEY = "suvida:doctors-updated";

export function notifyDoctorsUpdated() {
  window.localStorage.setItem(DOCTORS_UPDATED_KEY, String(Date.now()));
}

export function PublicDataRefresh() {
  const router = useRouter();

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === DOCTORS_UPDATED_KEY) router.refresh();
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [router]);

  return null;
}
