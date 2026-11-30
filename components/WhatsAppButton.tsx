import { MessageCircle, PhoneCall } from "lucide-react";
import { ClinicSettings } from "@/lib/content";

export function WhatsAppButton({ clinic }: { clinic?: ClinicSettings | null }) {
  const number = (clinic?.whatsapp_number || "+977 974-3622500").replace(/\D/g, "");
  const phone = (clinic?.phone || "+977 974-3622500").replace(/\D/g, "");
  if (!number) return null;
  return <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3"><a href={`tel:${phone}`} aria-label="Call Suvida Medix" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--theme-primary)] text-white shadow-lg transition hover:scale-105 md:hidden"><PhoneCall className="h-5 w-5" /></a><a href={`https://wa.me/${number}`} target="_blank" rel="noreferrer" aria-label="Chat with Suvida Medix on WhatsApp" className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"><MessageCircle className="h-7 w-7" /></a></div>;
}
