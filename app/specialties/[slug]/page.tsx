import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { DoctorCard } from "@/components/DoctorCard";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { TopInfoBar } from "@/components/ContactDetails";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { getSiteContent, type Specialty } from "@/lib/content";
import { optimizedLocalImage } from "@/lib/image-assets";
import { specialtyImage, specialtySlug } from "@/lib/specialties";

export const dynamic = "force-dynamic";

async function findSpecialty(slug: string) {
  const { specialties } = await getSiteContent();
  return specialties.find((specialty) => specialtySlug(specialty) === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const specialty = await findSpecialty((await params).slug);
  if (!specialty) return { title: "Specialty not found | Suvida Medix" };
  return {
    title: `${specialty.name} | Suvida Medix`,
    description:
      specialty.description ||
      specialty.subtitle ||
      `Explore ${specialty.name} care and specialists at Suvida Medix.`,
  };
}

function contactDigits(value: string) {
  return value.replace(/\D/g, "");
}

function SpecialtyPhoto({ specialty }: { specialty: Specialty }) {
  const image = specialtyImage(specialty);
  return (
    <div className="relative min-h-[300px] overflow-hidden rounded-[28px] bg-slate-100 md:min-h-[440px]">
      {image ? (
        <Image
          src={optimizedLocalImage(image)}
          alt={`${specialty.name} department`}
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-teal-100 to-slate-200" />
      )}
      {image && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(35deg, rgba(2, 6, 23, 0.78) 0%, rgba(2, 6, 23, 0.34) 38%, transparent 76%)",
          }}
        />
      )}
    </div>
  );
}

export default async function SpecialtyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { specialties, doctors, clinic } = await getSiteContent();
  const specialty = specialties.find(
    (item) => specialtySlug(item) === slug,
  );
  if (!specialty) notFound();

  const departmentDoctors = doctors.filter((doctor) => {
    const department = doctor.department?.trim().toLowerCase();
    return (
      Boolean(department) &&
      (department === specialty.name.trim().toLowerCase() ||
        department === specialty.slug?.trim().toLowerCase())
    );
  });
  const others = specialties
    .filter((item) => item.id !== specialty.id)
    .slice(0, 4);
  const phone = clinic.phone || clinic.appointment_phone || "";
  const whatsapp = clinic.whatsapp_number || phone;
  const address = [clinic.address, clinic.city].filter(Boolean).join(", ");
  const treatments = specialty.treats?.filter((item) => item.trim()) || [];

  return (
    <>
      <TopInfoBar clinic={clinic} />
      <Navbar />
      <main className="bg-white pb-16">
        <div className="mx-auto max-w-[1600px] px-[clamp(16px,4vw,64px)] pt-8 md:pt-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500"
          >
            <a href="/" className="hover:text-slate-900">
              Home
            </a>
            <span aria-hidden="true">/</span>
            <a href="/#specialties" className="hover:text-slate-900">
              Specialties
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-800">{specialty.name}</span>
          </nav>

          <section className="relative">
            <SpecialtyPhoto specialty={specialty} />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-12">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/80">
                Suvida Medix Department
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-6xl">
                {specialty.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-white/90 md:text-lg">
                {specialty.subtitle || `Thoughtful care in ${specialty.name}.`}
              </p>
            </div>
          </section>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-10">
              <section>
                <h2 className="text-2xl font-bold text-slate-950">
                  About this department
                </h2>
                <p className="mt-3 max-w-3xl whitespace-pre-line text-base leading-7 text-slate-600">
                  {specialty.description ||
                    `${specialty.name} at Suvida Medix provides attentive assessment, clear guidance and coordinated care for patients and families.`}
                </p>
              </section>

              {treatments.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold text-slate-950">
                    What we treat
                  </h2>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {treatments.map((treatment) => (
                      <li
                        key={treatment}
                        className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9D8A]" />
                        {treatment}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section id="department-doctors">
                <div className="mb-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F9D8A]">
                    Our team
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">
                    Our doctors in this department
                  </h2>
                </div>
                {departmentDoctors.length ? (
                  <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {departmentDoctors.map((doctor, index) => (
                      <DoctorCard key={doctor.id} doctor={doctor} index={index} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                    <p className="font-medium text-slate-700">
                      Doctors for this department will be added soon.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {phone && (
                        <PrimaryButton href={`tel:${contactDigits(phone)}`}>
                          <Phone className="h-4 w-4" />
                          Call the clinic
                        </PrimaryButton>
                      )}
                      {whatsapp && (
                        <SecondaryButton
                          href={`https://wa.me/${contactDigits(whatsapp)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <MessageCircle className="h-4 w-4" />
                          WhatsApp
                        </SecondaryButton>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>

            <aside className="h-fit rounded-3xl border border-slate-200 bg-slate-50 p-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-slate-950">
                Need an appointment?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Choose a time to speak with our care team.
              </p>
              <div className="mt-5 grid gap-3">
                <PrimaryButton
                  href={`/?specialty=${encodeURIComponent(specialty.name)}#booking`}
                  className="w-full"
                >
                  <CalendarDays className="h-4 w-4" />
                  Book an appointment
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
                {whatsapp && (
                  <SecondaryButton
                    href={`https://wa.me/${contactDigits(whatsapp)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp the clinic
                  </SecondaryButton>
                )}
              </div>
              {address && (
                <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-slate-500">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9D8A]" />
                  {address}
                </p>
              )}
            </aside>
          </div>

          {others.length > 0 && (
            <section className="mt-16 border-t border-slate-100 pt-10">
              <h2 className="text-2xl font-bold text-slate-950">
                Other specialties
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((item) => (
                  <a
                    key={item.id}
                    href={`/specialties/${specialtySlug(item)}`}
                    className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 font-semibold text-slate-800 transition hover:border-[#0F9D8A] hover:text-[#0F9D8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D8A]"
                  >
                    {item.name}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer clinic={clinic} />
    </>
  );
}
