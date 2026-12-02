"use client";

import { MessageCircle, PhoneCall } from "lucide-react";
import { useEffect, useState } from "react";
import { ClinicSettings } from "@/lib/content";

export function WhatsAppButton({ clinic }: { clinic?: ClinicSettings | null }) {
  const [formFocused, setFormFocused] = useState(false);
  const number = (clinic?.whatsapp_number || "+977 974-3622500").replace(/\D/g, "");
  const phone = (clinic?.phone || "+977 974-3622500").replace(/\D/g, "");

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      setFormFocused(
        target instanceof HTMLElement &&
          (target.matches("input, select, textarea") ||
            target.isContentEditable),
      );
    };
    const handleFocusOut = () => {
      window.setTimeout(() => {
        const target = document.activeElement;
        setFormFocused(
          target instanceof HTMLElement &&
            (target.matches("input, select, textarea") ||
              target.isContentEditable),
        );
      }, 0);
    };
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  if (!number) return null;
  return (
    <div
      className={`fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 transition-opacity duration-200 md:bottom-5 md:right-5 md:gap-3 ${
        formFocused ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <a
        href={`tel:${phone}`}
        aria-label="Call Suvida Medix"
        tabIndex={formFocused ? -1 : 0}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--theme-primary)] text-white shadow-lg transition hover:scale-105 md:hidden"
      >
        <PhoneCall className="h-5 w-5" />
      </a>
      <a
        href={`https://wa.me/${number}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Suvida Medix on WhatsApp"
        tabIndex={formFocused ? -1 : 0}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 md:h-14 md:w-14"
      >
        <MessageCircle className="h-6 w-6 md:h-7 md:w-7" />
      </a>
    </div>
  );
}
