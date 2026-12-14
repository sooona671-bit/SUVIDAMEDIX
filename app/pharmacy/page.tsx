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
  const [site, groupHome] = await Promise.all([
    getSiteContent(),
    getGroupHomeContent(),
  ]);
  return (
    <div className="public-site-shell">
      <HomeHeader clinic={site.clinic} />
      <DivisionPlaceholder
        division="Pharmacy"
        clinic={site.clinic}
        divisions={groupHome.divisions}
        settings={site.settings}
      />
      <Footer clinic={site.clinic} />
    </div>
  );
}
