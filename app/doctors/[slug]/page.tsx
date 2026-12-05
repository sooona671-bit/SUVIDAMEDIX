import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Languages,
  MapPin,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { TopInfoBar } from "@/components/ContactDetails";
import { Navbar } from "@/components/Navbar";
import { doctorInitials, doctorSlug, formatDoctorName } from "@/lib/doctors";
import { optimizedLocalImage } from "@/lib/image-assets";
import { getSiteContent, Doctor } from "@/lib/content";
import { PrimaryButton } from "@/components/ui/Buttons";

export const dynamic = "force-dynamic";
async function findDoctor(slug: string) {
  const { doctors } = await getSiteContent();
  return doctors.find((doctor) => doctorSlug(doctor) === slug);
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const doctor = await findDoctor((await params).slug);
  return doctor
    ? {
        title: `${formatDoctorName(doctor.name)} | Suvida Medix`,
        description:
          doctor.about ||
          `${formatDoctorName(doctor.name)}, ${doctor.title || doctor.department || "medical specialist"} at Suvida Medix.`,
      }
    : { title: "Doctor not found | Suvida Medix" };
}

function ProfilePhoto({ doctor }: { doctor: Doctor }) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-br from-teal-50 to-blue-100">
      {doctor.photo_url ? (
        <Image
          src={optimizedLocalImage(doctor.photo_url)}
          alt={formatDoctorName(doctor.name)}
          fill
          priority
          quality={90}
          sizes="(max-width: 768px) 100vw, 420px"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-teal-700">
          <UserRound className="h-20 w-20" strokeWidth={1.2} />
          <span className="text-5xl font-bold">{doctorInitials(doctor.name)}</span>
        </div>
      )}
    </div>
  );
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const content = await getSiteContent();
  const { slug } = await params;
  const doctor = content.doctors.find(
    (item) => doctorSlug(item) === slug,
  );
  if (!doctor) notFound();
  return (
    <>
      <TopInfoBar clinic={content.clinic} />
      <Navbar />
      <main className="bg-[#F3F8FD] px-6 py-16 lg:px-14">
        <div className="mx-auto max-w-[1200px]">
          <a
            href="/doctors"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E5BB8]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all doctors
          </a>
          <div className="mt-8 grid gap-12 lg:grid-cols-[420px_1fr]">
            <div>
              <ProfilePhoto doctor={doctor} />
              <div className="sticky bottom-5 mt-5">
                <PrimaryButton
                  href={`/?doctorId=${doctor.id}#booking`}
                  className="w-full"
                >
                  <CalendarDays className="h-5 w-5" />
                  Book an appointment with this doctor
                </PrimaryButton>
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${doctor.is_available === false ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"}`}
                >
                  {doctor.is_available === false ? "On leave" : "Available"}
                </span>
                <span className="text-sm font-semibold text-[#1E5BB8]">
                  {doctor.department}
                </span>
              </div>
              <h1 className="mt-4 text-4xl font-bold text-[#071B49] md:text-6xl">
                {formatDoctorName(doctor.name)}
              </h1>
              <p className="mt-3 text-xl font-semibold text-teal-700">
                {doctor.qualifications || doctor.title}
              </p>
              <div className="mt-6 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                {doctor.experience_years ? (
                  <p>
                    <strong>Experience:</strong> {doctor.experience_years}+
                    years
                  </p>
                ) : null}
                {doctor.nmc_number ? (
                  <p>
                    <strong>NMC No:</strong> {doctor.nmc_number}
                  </p>
                ) : null}
                {doctor.languages ? (
                  <p className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-[#1E5BB8]" />
                    {doctor.languages}
                  </p>
                ) : null}
                {doctor.consultation_fee ? (
                  <p>
                    <strong>Consultation:</strong> NPR {doctor.consultation_fee}
                  </p>
                ) : null}
              </div>
              <div className="mt-12 grid gap-8 md:grid-cols-2">
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-[#071B49]">
                    <UserRound className="h-5 w-5 text-[#1E5BB8]" />
                    About
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {doctor.about ||
                      doctor.description ||
                      "Dedicated to providing thoughtful, evidence-based care."}
                  </p>
                </section>
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-[#071B49]">
                    <GraduationCap className="h-5 w-5 text-[#1E5BB8]" />
                    Education
                  </h2>
                  <div className="mt-3 space-y-3 text-sm text-slate-600">
                    {doctor.education?.length ? (
                      doctor.education.map((item) => (
                        <p key={`${item.degree}-${item.institute}`}>
                          <strong>{item.degree}</strong>
                          <br />
                          {item.institute}
                          {item.year ? ` · ${item.year}` : ""}
                        </p>
                      ))
                    ) : (
                      <p>
                        Professional medical training and continuing education.
                      </p>
                    )}
                  </div>
                </section>
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-[#071B49]">
                    <Stethoscope className="h-5 w-5 text-[#1E5BB8]" />
                    Areas of expertise
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {doctor.expertise?.length ? (
                      doctor.expertise.map((item) => (
                        <span
                          key={item}
                          className="rounded-full bg-white px-3 py-2 text-xs text-slate-600 shadow-sm"
                        >
                          {item}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-600">
                        Specialist consultation and treatment
                      </span>
                    )}
                  </div>
                </section>
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-[#071B49]">
                    <MapPin className="h-5 w-5 text-[#1E5BB8]" />
                    OPD timings
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {doctor.opd_note ||
                      `${doctor.available_days || "Sun-Fri"}, ${doctor.start_time || "9:00"} – ${doctor.end_time || "17:00"}`}
                  </p>
                  {doctor.is_available !== false && (
                    <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Currently accepting appointments
                    </p>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer clinic={(await getSiteContent()).clinic} />
    </>
  );
}
