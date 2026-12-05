import { About } from "@/components/About";
import { Booking } from "@/components/Booking";
import { Doctors } from "@/components/Doctors";
import { Features } from "@/components/Features";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { PublicDataRefresh } from "@/components/PublicDataRefresh";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Specialties } from "@/components/Specialties";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ContactDetails, TopInfoBar } from "@/components/ContactDetails";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const {
    settings,
    heroSlides,
    features,
    doctors,
    specialties,
    locations,
    clinic,
    about,
  } = await getSiteContent();
  return (
    <div className="public-site-shell">
      <TopInfoBar clinic={clinic} />
      <Navbar overHero />
      <PublicDataRefresh />
      <ScrollReveal />
      <main className="pb-24 md:pb-0">
        <Hero settings={settings} slides={heroSlides} />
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
