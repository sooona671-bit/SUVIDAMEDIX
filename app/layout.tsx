import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Suvida Medix — Multi-Specialty Medical Clinic",
  description: "Expert healthcare designed around you.",
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    title: "Suvida Medix — Multi-Specialty Medical Clinic",
    description: "Expert healthcare designed around you.",
    type: "website",
    images: [{ url: "/images/logo.png", width: 1152, height: 768, alt: "Suvida Medix logo" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/logo.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className="font-sans antialiased selection:bg-slate-900 selection:text-white">{children}</body></html>;
}
