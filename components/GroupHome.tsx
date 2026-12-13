import Image from "next/image";
import {
  BadgeCheck,
  Clock3,
  HeartHandshake,
  Mail,
  MessageCircle,
  PhoneCall,
  Users,
  Hospital,
  Pill,
  Stethoscope,
  Truck,
} from "lucide-react";
import type { ClinicSettings, GroupHomeContent, GroupDivision } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { optimizedLocalImage } from "@/lib/image-assets";
import { DivisionCards } from "@/components/DivisionCards";

const icons = { Hospital, Pill, Stethoscope, Truck };

function DivisionCard({ division }: { division: GroupDivision }) {
  const Icon = icons[division.icon as keyof typeof icons] || Stethoscope;
  return (
    <article className="group relative flex min-h-[330px] flex-col overflow-hidden rounded-[28px] border border-white/80 bg-white/70 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.09)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(15,23,42,0.14)] sm:p-8">
      {division.image_url && (
        <div className="absolute inset-0">
          <Image
            src={optimizedLocalImage(division.image_url)}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover opacity-[0.12] transition duration-500 group-hover:scale-105 group-hover:opacity-[0.18]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/80 to-white" />
        </div>
      )}
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F9D8A]/10 text-[#0F9D8A]">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="relative mt-7 text-2xl font-bold tracking-tight text-slate-900">
        {division.title}
      </h2>
      <p className="relative mt-3 max-w-sm text-sm leading-6 text-slate-600">
        {division.description}
      </p>
      <div className="relative mt-auto pt-8">
        <SecondaryButton href={division.link}>Learn more</SecondaryButton>
      </div>
    </article>
  );
}

export function GroupHome({
  content,
  clinic,
}: {
  content: GroupHomeContent;
  clinic: ClinicSettings;
}) {
  const phone = clinic.phone || clinic.appointment_phone || content.contact_phone;
  const whatsapp = (
    clinic.whatsapp_number ||
    clinic.appointment_phone ||
    content.contact_whatsapp ||
    ""
  ).replace(/\D/g, "");
  const email = clinic.email || content.contact_email;
  const supportHours = clinic.opd_hours || clinic.opening_hours;

  return (
    <main>
      <section className="group-home-hero relative isolate bg-[#2E4A6B]">
        <div className="group-home-hero-photo absolute inset-0">
          <Image
            src={optimizedLocalImage(content.hero_image_url || "/images/hero-main.jpg")}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="group-home-hero-overlay absolute inset-0" />
        </div>
        <div className="group-home-hero-content relative z-10 mx-auto flex w-full max-w-[1600px] flex-col items-start px-[clamp(20px,5vw,80px)]">
          <Image
            src="/images/logo-mark-trimmed.png"
            alt="Suvida Medix logo"
            width={150}
            height={150}
            priority
            unoptimized
            className="mb-5 h-[clamp(72px,6vw,120px)] w-[clamp(72px,6vw,120px)] overflow-visible object-contain drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]"
          />
          <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 sm:text-xs">
            SUVIDA MEDIX GROUP
          </span>
          <h1 className="max-w-[740px] text-[clamp(40px,4.4vw,76px)] font-extrabold leading-[1.03] tracking-tight text-white drop-shadow-md">
            {content.hero_tagline || content.hero_headline}
          </h1>
          <p className="mt-5 max-w-[560px] text-[clamp(15px,1.15vw,18px)] font-medium leading-relaxed text-white/90 drop-shadow-sm">
            {content.hero_subtext}
          </p>
          <PrimaryButton
            href="#divisions"
            className="hero-fixed-primary mt-7"
          >
            EXPLORE OUR SERVICES
          </PrimaryButton>
        </div>
        <DivisionCards
          divisions={content.divisions}
          className="home-division-cards"
        />
      </section>

      <section
        id="contact"
        className="scroll-mt-24 bg-white px-5 py-8 sm:px-8 lg:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Trusted care", Icon: HeartHandshake },
              { label: "Experienced team", Icon: Users },
              { label: "Quality service", Icon: BadgeCheck },
              {
                label: "Support hours",
                value: supportHours || "Contact us for current hours",
                Icon: Clock3,
              },
            ].map(({ label, value, Icon }) => (
              <article
                key={label}
                className="about-clean-card flex min-h-[86px] items-center gap-3 rounded-[20px] border border-[#EEF2F6] bg-white p-4 text-[var(--theme-text)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A]">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{label}</span>
                  {value && (
                    <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                      {value}
                    </span>
                  )}
                </span>
              </article>
            ))}
          </div>

          <article className="about-clean-card mt-4 rounded-[20px] border border-[#EEF2F6] bg-white p-5 text-[var(--theme-text)] sm:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-950">
                  {content.contact_heading}
                </h2>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
                  {phone && (
                    <a
                      className="inline-flex items-center gap-2 hover:text-[#0F9D8A]"
                      href={`tel:${phone.replace(/\D/g, "")}`}
                    >
                      <PhoneCall className="h-4 w-4" />
                      {phone}
                    </a>
                  )}
                  {whatsapp && (
                    <a
                      className="inline-flex items-center gap-2 hover:text-[#0F9D8A]"
                      href={`https://wa.me/${whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  )}
                  {email && (
                    <a
                      className="inline-flex items-center gap-2 hover:text-[#0F9D8A]"
                      href={`mailto:${email}`}
                    >
                      <Mail className="h-4 w-4" />
                      {email}
                    </a>
                  )}
                </div>
              </div>
              {whatsapp && (
                <PrimaryButton
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Contact us
                </PrimaryButton>
              )}
            </div>
          </article>
        </div>
      </section>

      <section
        id="divisions"
        className="scroll-mt-24 bg-white px-5 py-16 sm:px-8 lg:px-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-5 md:grid-cols-3">
            {content.divisions.map((division) => (
              <DivisionCard key={division.id} division={division} />
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
