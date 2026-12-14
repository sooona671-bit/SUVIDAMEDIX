import Image from "next/image";
import { ArrowRight, PhoneCall, Mail } from "lucide-react";
import type {
  ClinicSettings,
  GroupDivision,
  SiteSettings,
} from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { DivisionCards } from "@/components/DivisionCards";
import { optimizedLocalImage } from "@/lib/image-assets";

export function DivisionPlaceholder({
  division,
  clinic,
  divisions,
  settings,
}: {
  division: string;
  clinic: Partial<ClinicSettings>;
  divisions: GroupDivision[];
  settings: SiteSettings;
}) {
  const phone = clinic.phone || clinic.appointment_phone;
  const email = clinic.email;
  const whatsapp = (clinic.whatsapp_number || "").replace(/\D/g, "");
  const divisionId =
    division === "Medical Supplier" ? "medical-supplier" : "pharmacy";
  const divisionImage =
    divisions.find((item) => item.id === divisionId)?.image_url ||
    settings.hero_image_url ||
    "/images/hero-main.jpg";
  const heroImage = optimizedLocalImage(divisionImage);
  const contactHref = whatsapp
    ? `https://wa.me/${whatsapp}`
    : email
      ? `mailto:${email}`
      : phone
        ? `tel:${phone.replace(/\D/g, "")}`
        : "/hospital#contact";
  return (
    <main id="coming-soon" className="division-placeholder-hero relative isolate">
      <div className="division-placeholder-photo absolute inset-0">
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover object-[70%_center]"
        />
        <div className="division-placeholder-overlay absolute inset-0" />
      </div>
      <div className="division-placeholder-content relative z-10 mx-auto w-full max-w-[1600px] px-[clamp(20px,5vw,80px)]">
        <section className="division-placeholder-copy w-full max-w-[720px] text-white">
          <Image
            src="/images/logo-mark-trimmed.png"
            alt="Suvida Medix logo"
            width={150}
            height={150}
            unoptimized
            priority
            className="mb-5 h-[clamp(72px,6vw,120px)] w-[clamp(72px,6vw,120px)] overflow-visible object-contain drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]"
          />
          <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 sm:text-xs">
            SUVIDA MEDIX GROUP
          </span>
          <h1 className="max-w-[740px] text-[clamp(40px,4.4vw,76px)] font-extrabold leading-[1.03] tracking-tight text-white drop-shadow-md">
            {division}
          </h1>
          <p className="mt-5 max-w-[560px] text-[clamp(15px,1.15vw,18px)] font-medium leading-relaxed text-white/90 drop-shadow-sm">
            Coming soon. We&apos;re preparing this division. Contact our team and
            we&apos;ll be happy to help.
          </p>
          <div className="mt-7 flex flex-col gap-3 min-[540px]:flex-row">
            <PrimaryButton
              href={contactHref}
              target={whatsapp ? "_blank" : undefined}
              rel={whatsapp ? "noreferrer" : undefined}
              className="hero-fixed-primary w-full min-[540px]:w-auto"
            >
              CONTACT US <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
            {phone && (
              <SecondaryButton
                href={`tel:${phone.replace(/\D/g, "")}`}
                className="hero-fixed-secondary w-full min-[540px]:w-auto"
              >
                <PhoneCall className="h-4 w-4" /> CALL US
              </SecondaryButton>
            )}
            {email && (
              <SecondaryButton
                href={`mailto:${email}`}
                className="hero-fixed-secondary w-full min-[540px]:w-auto"
              >
                <Mail className="h-4 w-4" /> EMAIL US
              </SecondaryButton>
            )}
          </div>
        </section>
        <DivisionCards
          divisions={divisions}
          className="division-placeholder-cards"
        />
      </div>
    </main>
  );
}
