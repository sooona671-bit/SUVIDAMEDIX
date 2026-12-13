import { ArrowRight, Clock3 } from "lucide-react";
import type { ClinicSettings, GroupDivision } from "@/lib/content";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { DivisionCards } from "@/components/DivisionCards";

export function DivisionPlaceholder({
  division,
  clinic,
  divisions,
}: {
  division: string;
  clinic: Partial<ClinicSettings>;
  divisions: GroupDivision[];
}) {
  const phone = clinic.phone || clinic.appointment_phone;
  const email = clinic.email;
  const whatsapp = (clinic.whatsapp_number || "").replace(/\D/g, "");
  const contactHref = whatsapp
    ? `https://wa.me/${whatsapp}`
    : phone
      ? `tel:${phone.replace(/\D/g, "")}`
      : email
        ? `mailto:${email}`
        : "/hospital#contact";
  return (
    <main id="coming-soon" className="division-placeholder-hero relative isolate flex min-h-[65vh] items-center justify-center overflow-hidden bg-slate-50 px-5 py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-0 -z-10 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl" />
      <section className="division-placeholder-content w-full max-w-2xl rounded-[30px] border border-white/90 bg-white/70 p-8 text-center shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A]">
          <Clock3 className="h-7 w-7" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#0F9D8A]">
          Suvida Medix Group
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-950">
          {division}
        </h1>
        <p className="mt-3 text-lg font-semibold text-slate-700">Coming soon</p>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
          We&apos;re preparing this division. Contact our team and we&apos;ll be happy to help.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PrimaryButton href={contactHref} target={whatsapp ? "_blank" : undefined} rel={whatsapp ? "noreferrer" : undefined}>
            Contact us <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
          {phone && (
            <SecondaryButton href={`tel:${phone.replace(/\D/g, "")}`}>
              Call us
            </SecondaryButton>
          )}
          {email && <SecondaryButton href={`mailto:${email}`}>Email us</SecondaryButton>}
        </div>
      </section>
      <DivisionCards
        divisions={divisions}
        hideDivision={division === "Medical Supplier" ? "medical-supplier" : "pharmacy"}
        className="division-placeholder-cards"
      />
    </main>
  );
}
