import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GroupHome } from "@/components/GroupHome";
import { HomeHeader } from "@/components/HomeHeader";
import { LegacyHospitalHashRedirect } from "@/components/LegacyHospitalHashRedirect";
import { getGroupHomeContent, getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Suvida Medix Group | Healthcare and Services",
  description:
    "Explore Suvida Medix Hospital, Medical Supplier and Pharmacy services.",
};

export default async function GroupHomePage() {
  const [site, group] = await Promise.all([
    getSiteContent(),
    getGroupHomeContent(),
  ]);
  return (
    <div className="public-site-shell">
      <LegacyHospitalHashRedirect />
      <HomeHeader clinic={site.clinic} />
      <GroupHome content={group} clinic={site.clinic} />
      <Footer clinic={site.clinic} />
    </div>
  );
}
