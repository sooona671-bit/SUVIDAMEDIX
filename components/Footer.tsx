import { Clock3, Mail, MapPin, MessageCircle, PhoneCall } from "lucide-react";
import type { ClinicSettings } from "@/lib/content";
import { Brand } from "@/components/Brand";
import { LogoWatermark } from "@/components/ui/LogoWatermark";

export function Footer({
  clinic,
}: {
  clinic?: Partial<ClinicSettings> | null;
}) {
  const phone = clinic?.phone;
  const whatsapp = (clinic?.whatsapp_number || "").replace(/\D/g, "");
  const email = clinic?.email;
  const address = [clinic?.address, clinic?.city].filter(Boolean).join(", ");
  const social = [
    clinic?.facebook_url && ["Facebook", clinic.facebook_url],
    clinic?.instagram_url && ["Instagram", clinic.instagram_url],
    clinic?.tiktok_url && ["TikTok", clinic.tiktok_url],
    clinic?.youtube_url && ["YouTube", clinic.youtube_url],
  ].filter(Boolean) as string[][];

  return (
    <footer className="logo-watermark-mobile-hidden relative isolate overflow-clip border-t border-slate-200 bg-white py-12 pb-24 text-xs text-slate-500 md:pb-12">
      <LogoWatermark side="left" opacity={0.05} />
      <div className="relative z-[1] mx-auto grid max-w-[1600px] gap-8 px-[clamp(16px,4vw,64px)] lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Brand imageClassName="h-14 w-14" />
          <p className="mt-4 max-w-sm">
            © {new Date().getFullYear()} Suvida Medix Group. Connected services,
            centered around people.
          </p>
        </div>
        <div className="space-y-3">
          <p className="font-bold uppercase tracking-wider text-slate-900">
            Contact
          </p>
          {phone && (
            <a
              className="flex items-center gap-2 hover:text-slate-900"
              href={`tel:${phone.replace(/\D/g, "")}`}
            >
              <PhoneCall className="h-4 w-4" />
              {phone}
            </a>
          )}
          {email && (
            <a
              className="flex items-center gap-2 hover:text-slate-900"
              href={`mailto:${email}`}
            >
              <Mail className="h-4 w-4" />
              {email}
            </a>
          )}
          {whatsapp && (
            <a
              className="flex items-center gap-2 hover:text-slate-900"
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          )}
          {address && (
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              {address}
            </p>
          )}
          {(clinic?.opd_hours || clinic?.opening_hours) && (
            <p className="flex items-start gap-2">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
              {clinic.opd_hours || clinic.opening_hours}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <p className="font-bold uppercase tracking-wider text-slate-900">
            Quick links
          </p>
          <a className="block hover:text-slate-900" href="/">
            Hospital
          </a>
          <a className="block hover:text-slate-900" href="/medical-supplier">
            Medical Supplier
          </a>
          <a className="block hover:text-slate-900" href="/pharmacy">
            Pharmacy
          </a>
          <a className="block font-semibold text-[#0F9D8A] hover:underline" href="/booking-status">
            Track Booking
          </a>
          {social.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-3">
              {social.map(([label, url]) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold hover:text-slate-900"
                >
                  {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
