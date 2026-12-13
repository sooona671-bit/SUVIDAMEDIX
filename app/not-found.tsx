import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { getSiteContent } from "@/lib/content";

export default async function NotFound() {
  const { clinic } = await getSiteContent();

  return (
    <div className="public-site-shell">
      <Navbar clinic={clinic} />
      <main className="flex min-h-[65vh] flex-col items-center justify-center bg-slate-50 px-6 py-20 text-center">
        <Brand
          className="mb-8"
          imageClassName="h-16 w-16 sm:h-20 sm:w-20"
          priority
        />
        <p className="text-[clamp(5rem,16vw,9rem)] font-extrabold leading-none tracking-tight text-[var(--theme-primary)]">
          404
        </p>
        <h1 className="mt-5 text-xl font-bold text-[var(--theme-text)] sm:text-2xl">
          This page could not be found
        </h1>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <PrimaryButton href="/">BACK TO HOME</PrimaryButton>
          <SecondaryButton href="/hospital#booking">BOOK AN APPOINTMENT</SecondaryButton>
        </div>
      </main>
      <Footer clinic={clinic} />
    </div>
  );
}
