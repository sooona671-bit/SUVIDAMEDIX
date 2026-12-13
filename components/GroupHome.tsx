import Image from "next/image";
import { Hospital, Pill, Stethoscope, Truck } from "lucide-react";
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
  const phone = content.contact_phone || clinic.phone || clinic.appointment_phone;
  const whatsapp = (
    content.contact_whatsapp ||
    clinic.whatsapp_number ||
    clinic.appointment_phone ||
    ""
  ).replace(/\D/g, "");
  const email = content.contact_email || clinic.email;

  return (
    <main>
      <section className="group-home-hero relative isolate overflow-hidden bg-slate-50 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-14 lg:pb-24 lg:pt-20">
        <div className="absolute inset-0 -z-10">
          <Image
            src={optimizedLocalImage(content.hero_image_url)}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center opacity-[0.12]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/70" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-[#2E4A6B]/75 via-[#2E4A6B]/20 to-transparent"
        />
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-10 -z-10 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="mx-auto flex max-w-[1280px] flex-col items-center text-center">
          <Image
            src="/images/logo-mark-trimmed.png"
            alt="Suvida Medix logo"
            width={144}
            height={144}
            priority
            unoptimized
            className="h-24 w-24 object-contain drop-shadow-sm sm:h-32 sm:w-32"
          />
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            {content.hero_headline}
          </h1>
          <p className="mt-4 rounded-2xl border border-white/80 bg-white/65 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-xl sm:text-base">
            {content.hero_tagline}
          </p>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            {content.hero_subtext}
          </p>
        </div>
        <DivisionCards
          divisions={content.divisions}
          className="home-division-cards"
        />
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

      <section
        id="contact"
        className="scroll-mt-24 bg-slate-50 px-5 py-12 sm:px-8 lg:px-14"
      >
        <div className="mx-auto max-w-[1280px] rounded-[26px] border border-white/90 bg-white/65 p-6 shadow-[0_18px_52px_rgba(15,23,42,0.09)] backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-950">
                {content.contact_heading}
              </h2>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-700">
                {phone && (
                  <a
                    className="inline-flex items-center gap-2 hover:text-[#0F9D8A]"
                    href={`tel:${phone.replace(/\D/g, "")}`}
                  >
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
                    WhatsApp
                  </a>
                )}
                {email && (
                  <a
                    className="inline-flex items-center gap-2 hover:text-[#0F9D8A]"
                    href={`mailto:${email}`}
                  >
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
        </div>
      </section>
    </main>
  );
}
