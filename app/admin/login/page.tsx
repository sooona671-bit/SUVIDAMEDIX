"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("error") === "access-denied") setError("Access denied, this area is for Suvida Medix admin only"); }, []);

  const signIn = async () => {
    setLoading(true);
    setError("");
    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (signInError) { setError("We couldn’t start Google sign-in. Please try again."); setLoading(false); }
  };

  return <main className="hero-glow-bg flex min-h-screen items-center justify-center px-6 py-12"><div className="w-full max-w-md rounded-3xl border border-white/60 bg-white/80 p-8 text-center shadow-xl backdrop-blur-xl"><Image src="/images/logo.png" alt="Suvida Medix logo" width={220} height={80} className="mx-auto mb-8 h-16 w-auto object-contain" priority /><p className="text-xs font-bold uppercase tracking-[.2em] text-teal-700">Private admin area</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">Welcome back</h1><p className="mt-3 text-sm leading-relaxed text-slate-500">Sign in with the authorized Suvida Medix Google account to manage your website.</p>{error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}<button onClick={signIn} disabled={loading} className="mt-8 flex w-full items-center justify-center gap-3 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70"><span className="text-lg">G</span>{loading ? "Opening Google…" : "Sign in with Google"}</button><a href="/" className="mt-5 inline-block text-xs font-medium text-slate-500 transition hover:text-slate-900">Return to website</a></div></main>;
}
