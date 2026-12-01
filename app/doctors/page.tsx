import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DoctorsDirectory } from "@/components/DoctorsDirectory";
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
      <Navbar />
      <main className="bg-slate-50/70 px-6 py-24 lg:px-14">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F9D8A]">
            Our doctors
          </p>
          <h1 className="mt-3 text-4xl font-bold text-[var(--theme-text)] md:text-6xl">
            Care from people who listen.
          </h1>
          <p className="mt-4 max-w-2xl text-slate-500">
            Find the right specialist for your care and book a consultation with
            confidence.
          </p>
          <div className="mt-12">
            <DoctorsDirectory doctors={doctors} specialties={specialties} />
          </div>
        </div>
      </main>
      <Footer clinic={clinic} />
    </>
  );
}
