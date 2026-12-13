import type { Metadata } from "next";
import { About } from "@/components/About";
import { Booking } from "@/components/Booking";
import { Doctors } from "@/components/Doctors";
import { Features } from "@/components/Features";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HomeHeader } from "@/components/HomeHeader";
import { PublicDataRefresh } from "@/components/PublicDataRefresh";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Specialties } from "@/components/Specialties";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ContactDetails } from "@/components/ContactDetails";
import { getGroupHomeContent, getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Suvida Medix Hospital | Compassionate Multi-Specialty Care",
  description:
    "Book appointments and explore services, specialties and doctors at Suvida Medix Hospital.",
};

export default async function HospitalPage() {
  const [site, groupHome] = await Promise.all([
    getSiteContent(),
    getGroupHomeContent(),
  ]);
  const { settings, features, doctors, specialties, locations, clinic, about } =
    site;
  return (
    <div className="public-site-shell">
      <HomeHeader clinic={clinic} />
      <PublicDataRefresh />
      <ScrollReveal />
      <main className="pb-24 md:pb-0">
        <Hero settings={settings} divisions={groupHome.divisions} />
        <Features settings={settings} cards={features} />
        <Specialties specialties={specialties} />
        <About content={about} settings={settings} />
        <Doctors doctors={doctors} />
        <Booking specialties={specialties} doctors={doctors} clinic={clinic} />
        <ContactDetails clinic={clinic} locations={locations} />
      </main>
      <Footer clinic={clinic} />
      <WhatsAppButton clinic={clinic} />
    </div>
  );
}
