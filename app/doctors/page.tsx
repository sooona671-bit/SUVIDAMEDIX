import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DoctorsDirectory } from "@/components/DoctorsDirectory";
import { TopInfoBar } from "@/components/ContactDetails";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Our Doctors | Suvida Medix",
  description: "Meet the physicians and specialists at Suvida Medix.",
};

export default async function DoctorsPage() {
  const { doctors, specialties, clinic } = await getSiteContent();
  return (
    <>
      <TopInfoBar clinic={clinic} />
      <Navbar />
      <main className="bg-white px-6 py-24">
        <div className="mx-auto max-w-[1100px]">
          <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-slate-500">
            OUR DOCTORS
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--theme-text)] md:text-[40px]">
            Meet Our Leading Physicians
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Experienced, caring doctors who take the time to listen and explain.
          </p>
          </div>
          <div className="mt-10">
            <DoctorsDirectory doctors={doctors} specialties={specialties} />
          </div>
        </div>
      </main>
      <Footer clinic={clinic} />
    </>
  );
}
