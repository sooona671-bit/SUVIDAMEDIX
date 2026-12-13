import type { Metadata } from "next";
import { DivisionPlaceholder } from "@/components/DivisionPlaceholder";
import { Footer } from "@/components/Footer";
import { HomeHeader } from "@/components/HomeHeader";
import { getGroupHomeContent, getSiteContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Medical Supplier | Suvida Medix Group",
  description: "Suvida Medix medical supplier division. Coming soon.",
};

export default async function MedicalSupplierPage() {
  const [{ clinic }, groupHome] = await Promise.all([
    getSiteContent(),
    getGroupHomeContent(),
  ]);
  return (
    <div className="public-site-shell">
      <HomeHeader clinic={clinic} />
      <DivisionPlaceholder
        division="Medical Supplier"
        clinic={clinic}
        divisions={groupHome.divisions}
      />
      <Footer clinic={clinic} />
    </div>
  );
}
