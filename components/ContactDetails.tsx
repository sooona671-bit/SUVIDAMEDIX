"use client";

import {
  Ambulance,
  Check,
  Clock3,
  Copy,
  FlaskConical,
  Globe2,
  Mail,
  MapPin,
  PhoneCall,
  Pill,
  Siren,
} from "lucide-react";
import { useState } from "react";
import { ClinicSettings, Location } from "@/lib/content";
import { PrimaryButton } from "@/components/ui/Buttons";
import { notify } from "@/lib/notify";

const fallback: ClinicSettings = {
  clinic_name: "Suvida Medix",
  phone: "+977 974-3622500",
  appointment_phone: "+977 974-3622500",
  landline: null,
  whatsapp_number: "+977 974-3622500",
  email: "suvidamedix@gmail.com",
  address: null,
  city: null,
  google_maps_link: null,
  google_maps_embed_url: null,
  opening_hours: null,
  opd_hours: null,
  saturday_hours: null,
  ambulance_phone: null,
  lab_hours: null,
  emergency_phone: null,
  emergency_24x7: false,
  pharmacy_24x7: false,
  facebook_url: null,
  instagram_url: null,
  tiktok_url: null,
  youtube_url: null,
  booking_open: true,
};

function value(clinic: ClinicSettings | null | undefined, key: keyof ClinicSettings) {
  return clinic?.[key] || fallback[key];
}
function digits(number: string | null | undefined) {
  return (number || "").replace(/\D/g, "");
}
function WhatsAppMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current"><path d="M20.5 3.5A11.9 11.9 0 0 0 12.03 0C5.45 0 .1 5.35.1 11.93c0 2.1.55 4.15 1.6 5.96L0 24l6.25-1.64a11.9 11.9 0 0 0 5.77 1.47h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.18-3.46-8.4ZM12.03 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.71.98.99-3.62-.23-.37a9.86 9.86 0 0 1-1.51-5.27C2.17 6.49 6.59 2.07 12.03 2.07c2.64 0 5.12 1.03 6.98 2.89a9.83 9.83 0 0 1 2.89 6.97c0 5.44-4.43 9.87-9.87 9.87Zm5.42-7.39c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.48-.88-.78-1.48-1.74-1.65-2.03-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.03 1.01-1.03 2.47s1.05 2.87 1.2 3.07c.15.2 2.06 3.15 4.99 4.42.7.3 1.25.48 1.68.61.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.41.25-.69.25-1.28.17-1.41-.07-.12-.27-.2-.57-.35Z" /></svg>;
}

function iconClass(kind: "phone" | "whatsapp" | "email" | "emergency" | "neutral") {
  if (kind === "whatsapp") return "bg-[#25D366] text-white";
  if (kind === "emergency") return "bg-red-100 text-red-600";
  if (kind === "phone") return "bg-[var(--theme-primary)] text-white";
  if (kind === "email") return "bg-slate-100 text-[var(--theme-text)]";
  return "bg-slate-100 text-[var(--theme-text)]";
}

function ContactItem({ label, text, href, icon, kind = "neutral", copyable = false }: { label: string; text?: string | null; href?: string; icon: React.ReactNode; kind?: "phone" | "whatsapp" | "email" | "emergency" | "neutral"; copyable?: boolean }) {
  const [copied, setCopied] = useState(false);
  if (!text) return null;
  const copy = async () => {
    try {
      if (!navigator.clipboard)
        throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      notify.success("Copied", { description: `${label} copied to clipboard.` });
    } catch (error) {
      console.error("[Contact details] Clipboard copy failed:", error);
      notify.error("Could not copy to clipboard.", {
        description: error instanceof Error ? error.message : String(error),
      });
    }
  };
  const content = <><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition duration-200 group-hover:scale-105 group-hover:shadow-md ${iconClass(kind)}`}>{icon}</span><span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">{label}</span><span className="mt-1 block break-words font-bold text-[var(--theme-text)] group-hover:underline">{text}</span></span></>;
  return <div className="group flex items-center gap-3">{href ? <a href={href} className="flex min-w-0 items-center gap-3">{content}</a> : content}{copyable && <button type="button" aria-label={`Copy ${label}`} onClick={copy} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-[var(--theme-text)]">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button>}</div>;
}

export function TopInfoBar({ clinic }: { clinic?: ClinicSettings | null }) {
  const phone = value(clinic, "phone") as string;
  const email = value(clinic, "email") as string;
  const whatsapp = value(clinic, "whatsapp_number") as string;
  return (
    <div className="top-info-bar hidden h-8 border-b border-slate-200/80 bg-slate-50 text-[12.5px] leading-none text-slate-600 min-[1024px]:block">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3 px-[clamp(16px,4vw,64px)]">
        <div className="flex items-center gap-3">
          <a
            href={`tel:${digits(phone)}`}
            className="inline-flex items-center gap-1.5 hover:text-[var(--theme-text)]"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {phone}
          </a>
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-1.5 hover:text-[var(--theme-text)]"
          >
            <Mail className="h-3.5 w-3.5" />
            {email}
          </a>
          <a
            href={`https://wa.me/${digits(whatsapp)}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => notify.info("WhatsApp opened")}
            className="inline-flex items-center gap-1.5 hover:text-[var(--theme-text)]"
          >
            <WhatsAppMark />
            WhatsApp
          </a>
          {clinic?.emergency_24x7 && clinic.emergency_phone && (
            <a
              href={`tel:${digits(clinic.emergency_phone)}`}
              className="inline-flex items-center gap-1.5 font-bold text-red-600"
            >
              <Siren className="h-3.5 w-3.5" />
              24/7 Emergency
            </a>
          )}
        </div>
        <SocialLinks clinic={clinic} />
      </div>
    </div>
  );
}

function SocialLinks({ clinic }: { clinic?: ClinicSettings | null }) { const links = [{ url: clinic?.facebook_url, label: "Facebook" }, { url: clinic?.instagram_url, label: "Instagram" }, { url: clinic?.youtube_url, label: "YouTube" }]; return <div className="flex items-center gap-3">{links.filter(item => item.url).map(item => <a key={item.label} href={item.url!} target="_blank" rel="noreferrer" aria-label={item.label} className="text-slate-500 hover:text-[var(--theme-text)]"><Globe2 className="h-4 w-4" /></a>)}{clinic?.tiktok_url && <a href={clinic.tiktok_url} target="_blank" rel="noreferrer" aria-label="TikTok" className="text-slate-500 hover:text-[var(--theme-text)]"><Globe2 className="h-4 w-4" /></a>}</div>; }

export function ContactDetails({
  clinic,
  locations,
}: {
  clinic?: ClinicSettings | null;
  locations: Location[];
}) {
  const phone = value(clinic, "phone") as string;
  const appointmentPhone = (value(clinic, "appointment_phone") as string) || phone;
  const whatsapp = value(clinic, "whatsapp_number") as string;
  const email = value(clinic, "email") as string;
  const emergency = clinic?.emergency_24x7 ? clinic.emergency_phone : null;
  const address = [clinic?.address, clinic?.city].filter(Boolean).join(", ");
  const hours = clinic?.opd_hours || clinic?.opening_hours;
  const mapQuery = locations
    .map((location) => [location.name, location.address].filter(Boolean).join(", "))
    .filter(Boolean)
    .join(" | ");
  const mapUrl =
    clinic?.google_maps_embed_url ||
    (mapQuery
      ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`
      : null);

  return (
    <>
      <section id="locations" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Visit us
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[var(--theme-text)]">
              Our Locations
            </h2>
          </div>
          {locations.length === 1 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              <LocationCard location={locations[0]} wide />
              {mapUrl && <LocationMap src={mapUrl} />}
            </div>
          ) : (
            <>
              {locations.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {locations.map((location) => (
                    <LocationCard key={location.id} location={location} />
                  ))}
                </div>
              )}
              {mapUrl && (
                <div className="mt-5">
                  <LocationMap src={mapUrl} />
                </div>
              )}
            </>
          )}
        </div>
      </section>
      <section
        id="contact"
        className="border-t border-slate-200 bg-white py-20"
      >
      <div className="mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)]">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Contact &amp; Emergency
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--theme-text)] md:text-4xl">
            We&apos;re here when you need us.
          </h2>
        </div>
        {emergency && (
          <div className="mb-8 flex flex-col justify-between gap-6 rounded-3xl border border-red-100 bg-red-50 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <div className="flex items-center gap-3 text-red-600">
                <Siren className="h-6 w-6" />
                <p className="text-xs font-bold uppercase tracking-widest">
                  24/7 Emergency
                </p>
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
              </div>
              <a
                href={`tel:${digits(emergency)}`}
                className="mt-3 block text-3xl font-extrabold text-red-700"
              >
                {emergency}
              </a>
              {clinic?.ambulance_phone && (
                <p className="mt-2 text-sm text-red-700">
                  Ambulance: {clinic.ambulance_phone}
                </p>
              )}
            </div>
            <PrimaryButton href={`tel:${digits(emergency)}`}>
              Call Now
            </PrimaryButton>
          </div>
        )}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-5">
            <ContactItem
              label="Appointments"
              text={appointmentPhone}
              href={`tel:${digits(appointmentPhone)}`}
              icon={<PhoneCall className="h-5 w-5" />}
              kind="phone"
              copyable
            />
          </div>
          <div className="rounded-2xl border border-slate-200 p-5">
            <ContactItem
              label="WhatsApp"
              text={whatsapp}
              href={`https://wa.me/${digits(whatsapp)}`}
              icon={<WhatsAppMark />}
              kind="whatsapp"
              copyable
            />
          </div>
          <div className="rounded-2xl border border-slate-200 p-5">
            <ContactItem
              label="Email us"
              text={email}
              href={`mailto:${email}`}
              icon={<Mail className="h-5 w-5" />}
              kind="email"
              copyable
            />
          </div>
          <div className="rounded-2xl border border-slate-200 p-5">
            <ContactItem
              label="Address"
              text={address}
              href={clinic?.google_maps_link || undefined}
              icon={<MapPin className="h-5 w-5" />}
            />
            {clinic?.google_maps_link && (
              <a
                href={clinic.google_maps_link}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-[var(--theme-text)] underline"
              >
                Get Directions
              </a>
            )}
          </div>
          <div className="rounded-2xl border border-slate-200 p-5">
            <ContactItem
              label="OPD timings"
              text={hours}
              icon={<Clock3 className="h-5 w-5" />}
            />
            {clinic?.saturday_hours && (
              <p className="mt-3 text-xs text-slate-500">
                Saturday: {clinic.saturday_hours}
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-slate-200 p-5">
            <ContactItem
              label="Lab & Pharmacy"
              text={clinic?.lab_hours || "Contact clinic"}
              icon={<FlaskConical className="h-5 w-5" />}
            />
            {clinic?.pharmacy_24x7 && (
              <span className="mt-3 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--theme-text)]">
                Pharmacy 24/7
              </span>
            )}
            <div className="sr-only">
              <Pill />
              <Ambulance />
            </div>
          </div>
        </div>

      </div>
      </section>
    </>
  );
}

function LocationCard({
  location,
  wide = false,
}: {
  location: Location;
  wide?: boolean;
}) {
  const address = location.address || "";
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [location.name, address].filter(Boolean).join(", "),
  )}`;
  const timings = (location.hours || "").split(/\r?\n/).filter(Boolean);
  return (
    <article
      className={`rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 ${
        wide ? "flex flex-col justify-between sm:p-7" : ""
      }`}
    >
      <div>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[var(--theme-primary)]">
            <MapPin className="h-5 w-5" />
          </span>
          <div>
            <h4 className="font-bold text-[var(--theme-text)]">{location.name}</h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {address || "Address coming soon"}
            </p>
          </div>
        </div>
        {timings.length > 0 && (
          <div className="mt-4 space-y-1 text-xs text-slate-500">
            {timings.map((timing, index) => (
              <p key={`${timing}-${index}`}>{timing}</p>
            ))}
          </div>
        )}
      </div>
      <a
        href={directions}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--theme-text)] underline underline-offset-4"
      >
        Get Directions
      </a>
    </article>
  );
}

function LocationMap({ src }: { src: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--theme-border)]">
      <iframe
        title="Suvida Medix locations map"
        src={src}
        className="h-64 w-full border-0 sm:h-72"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
