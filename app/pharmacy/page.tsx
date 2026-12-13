import type { Metadata } from "next";
import { DivisionPlaceholder } from "@/components/DivisionPlaceholder";
import { Footer } from "@/components/Footer";
import { HomeHeader } from "@/components/HomeHeader";
import { getGroupHomeContent, getSiteContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pharmacy | Suvida Medix Group",
  description: "Suvida Medix pharmacy division. Coming soon.",
};

export default async function PharmacyPage() {
  const [{ clinic }, groupHome] = await Promise.all([
    getSiteContent(),
    getGroupHomeContent(),
  ]);
  return (
    <div className="public-site-shell">
      <HomeHeader clinic={clinic} />
      <DivisionPlaceholder
        division="Pharmacy"
        clinic={clinic}
        divisions={groupHome.divisions}
      />
      <Footer clinic={clinic} />
    </div>
  );
}
