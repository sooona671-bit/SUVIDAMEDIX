import Image from "next/image";
import { ArrowRight, Clock3, PhoneCall, Mail } from "lucide-react";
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
        <section className="division-placeholder-card">
          <span className="division-placeholder-icon" aria-hidden="true">
            <Clock3 />
          </span>
          <span className="division-placeholder-label">
            SUVIDA MEDIX GROUP
          </span>
          <h1>
            {division}
          </h1>
          <p className="division-placeholder-coming-soon">Coming soon</p>
          <p className="division-placeholder-description">
            We&apos;re preparing this division. Contact our team and we&apos;ll be
            happy to help.
          </p>
          <div className="division-placeholder-actions">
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
