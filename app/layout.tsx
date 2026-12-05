import type { Metadata } from "next";
import { AppToaster } from "@/components/AppToaster";
import "./globals.css";

export const metadata: Metadata = {
  title: "Suvida Medix — Multi-Specialty Medical Clinic",
  description: "Expert healthcare designed around you.",
  icons: {
    icon: "/images/logo-mark-trimmed.png",
    apple: "/images/logo-mark-trimmed.png",
  },
  openGraph: {
    title: "Suvida Medix — Multi-Specialty Medical Clinic",
    description: "Expert healthcare designed around you.",
    type: "website",
    images: [{ url: "/images/logo-trimmed.png", width: 526, height: 530, alt: "Suvida Medix logo" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/logo-trimmed.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className="font-sans antialiased selection:bg-slate-900 selection:text-white">{children}<AppToaster /></body></html>;
}
