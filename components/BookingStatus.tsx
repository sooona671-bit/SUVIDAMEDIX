"use client";

import Image from "next/image";
import {
  CalendarDays,
  Check,
  CircleAlert,
  Clock3,
  MapPin,
  MessageCircle,
  Search,
  UserRound,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  normalizeBookingPhone,
  readRecentBookings,
  type RecentBooking,
} from "@/lib/recent-bookings";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import type { ClinicSettings } from "@/lib/content";
import { optimizedLocalImage } from "@/lib/image-assets";

type Result = {
  status: string;
  booking_code: string;
  full_name: string;
  specialty: string;
  preferred_date: string;
  preferred_time: string | null;
  doctor_name: string | null;
  doctor_photo_url: string | null;
  confirmed_date: string | null;
  confirmed_time: string | null;
  cancel_reason: string | null;
};

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date);
}

function formatTime(value: string | null) {
  if (!value) return "Not set";
  const [hours, minutes] = value.slice(0, 5).split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

function calendarEscape(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\n/g, "\\n");
}

function downloadCalendar(result: Result, date: string, time: string) {
  const [year, month, day] = date.split("-");
  const [hour, minute] = time.split(":").map(Number);
  const startHour = hour || 9;
  const startMinute = minute || 0;
  const endTotalMinutes = startHour * 60 + startMinute + 30;
  const endHour = Math.floor(endTotalMinutes / 60) % 24;
  const endMinute = endTotalMinutes % 60;
  const localStart = `${year}${month}${day}T${String(startHour).padStart(2, "0")}${String(startMinute).padStart(2, "0")}00`;
  const localEnd = `${year}${month}${day}T${String(endHour).padStart(2, "0")}${String(endMinute).padStart(2, "0")}00`;
  const utc = (value: Date) =>
    value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const event = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Suvida Medix//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${calendarEscape(result.booking_code)}@suvidamedix`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART;TZID=Asia/Kathmandu:${localStart}`,
    `DTEND;TZID=Asia/Kathmandu:${localEnd}`,
    `SUMMARY:${calendarEscape(`Suvida Medix appointment - ${result.full_name}`)}`,
    `DESCRIPTION:${calendarEscape(`Booking ID: ${result.booking_code}\\n${result.specialty}${result.doctor_name ? `\\nDoctor: ${result.doctor_name}` : ""}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob([event], { type: "text/calendar;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${result.booking_code}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

function normalizeBookingStatus(status: string) {
  if (status === "new" || status === "pending")
    return {
      label: "Pending",
      detail: "Waiting for confirmation",
      style: "border-amber-200 bg-amber-50/80 text-amber-800",
    };
  if (status === "confirmed")
    return {
      label: "Confirmed",
      detail: "Your appointment is confirmed",
      style: "border-[#0F9D8A]/20 bg-[#0F9D8A]/10 text-[#0F9D8A]",
    };
  if (status === "completed")
    return {
      label: "Completed",
      detail: "Your visit is complete",
      style: "border-slate-300 bg-slate-800 text-white",
    };
  if (status === "cancelled")
    return {
      label: "Cancelled",
      detail: "This appointment was cancelled",
      style: "border-rose-200 bg-rose-50/80 text-rose-700",
    };
  return {
    label: status.replaceAll("_", " "),
    detail: "Booking status",
    style: "border-slate-200 bg-white/70 text-slate-700",
  };
}

export function BookingStatus() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<RecentBooking[]>([]);
  const [clinic, setClinic] = useState<Partial<ClinicSettings> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryCode = params.get("code");
    if (queryCode) setCode(queryCode.trim());
    try {
      const saved = readRecentBookings();
      setRecent(saved);
      const currentBooking = queryCode
        ? saved.find(
            (item) => item.code.toUpperCase() === queryCode.trim().toUpperCase(),
          )
        : saved[0];
      if (!queryCode && currentBooking) setCode(currentBooking.code);
      if (currentBooking)
        setPhone(normalizeBookingPhone(currentBooking.phone));
    } catch (storageError) {
      console.error("[BookingStatus] Could not read recent bookings:", storageError);
    }
    if (supabase) {
      void supabase
        .from("clinic_settings")
        .select("whatsapp_number,appointment_phone,google_maps_link,address,city")
        .eq("id", 1)
        .maybeSingle()
        .then(({ data, error: settingsError }) => {
          if (settingsError) {
            console.error(
              "[BookingStatus] Could not load clinic settings:",
              settingsError.message,
            );
            return;
          }
          if (data) setClinic(data as Partial<ClinicSettings>);
        });
    }
  }, []);

  const checkStatus = async (bookingCode: string, contactPhone: string) => {
    const normalizedCode = bookingCode.trim().toUpperCase();
    const normalizedPhone = normalizeBookingPhone(contactPhone);
    setCode(normalizedCode);
    setPhone(contactPhone);
    setError("");
    setResult(null);
    if (!normalizedCode || !normalizedPhone) {
      setError("Please enter your Booking ID and phone number.");
      return;
    }
    if (!/^9[678]\d{8}$/.test(normalizedPhone)) {
      setError(
        "We couldn't find a booking with these details. Please check and try again.",
      );
      return;
    }
    if (!supabase) {
      setError("We are unable to connect right now. Please try again shortly.");
      return;
    }
    setLoading(true);
    const response = await supabase.rpc("get_booking_status", {
      p_code: normalizedCode,
      p_phone: normalizedPhone,
    });
    setLoading(false);
    if (response.error) {
      console.error("[BookingStatus] Status lookup failed:", response.error);
      setError("We could not check that booking right now. Please try again.");
      return;
    }
    if (!response.data?.length) {
      setError(
        "We couldn't find a booking with these details. Please check and try again.",
      );
      return;
    }
    setResult(response.data[0] as Result);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void checkStatus(code, phone);
  };

  const forgotBookingId = () => {
    const savedBooking = recent.find(
      (item) => normalizeBookingPhone(item.phone) === normalizeBookingPhone(phone),
    );
    const name =
      savedBooking?.name ||
      window.prompt("Please enter your name for the WhatsApp message.") ||
      "";
    if (!name) return;
    const message = encodeURIComponent(
      `Hi, I forgot my Booking ID. My name is ${name} and my phone is ${phone}.`,
    );
    window.open(`https://wa.me/9779743622500?text=${message}`, "_blank", "noopener,noreferrer");
  };

  const status = result ? normalizeBookingStatus(result.status) : null;
  const stepIndex =
    result?.status === "completed" || result?.status === "no_show"
      ? 2
      : result?.status === "confirmed"
        ? 1
        : 0;
  const appointmentDate =
    result?.confirmed_date || result?.preferred_date || "";
  const appointmentTime =
    result?.confirmed_time || result?.preferred_time || "";
  const visitType = result?.confirmed_date
    ? "Confirmed appointment"
    : "Requested appointment";
  const whatsapp = (
    clinic?.whatsapp_number ||
    clinic?.appointment_phone ||
    "+977 974-3622500"
  ).replace(/\D/g, "");
  const mapsHref =
    clinic?.google_maps_link ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      [clinic?.address, clinic?.city].filter(Boolean).join(", ") ||
        "Suvida Medix",
    )}`;

  return (
    <>
      <Navbar />
      <main className="relative isolate min-h-screen overflow-hidden bg-slate-50/80 px-6 pb-20 pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-44 -z-10 h-80 w-80 rounded-full bg-[#0F9D8A]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-96 -z-10 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl"
        />
        <div className="mx-auto max-w-3xl">
          <header className="mb-9 text-center">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#0F9D8A]">
              TRACK YOUR BOOKING
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--theme-text)] md:text-5xl">
              Check your appointment status
            </h1>
            <p className="mt-3 text-sm text-slate-600">
              Enter the Booking ID and phone number used for your request.
            </p>
          </header>

          <form
            onSubmit={submit}
            className="rounded-[28px] border border-white/80 bg-white/60 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3 border-b border-slate-200/80 pb-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/60 shadow-sm">
                <Image
                  src="/images/logo-trimmed.png"
                  alt="Suvida Medix"
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 object-contain"
                />
              </span>
              <div>
                <h2 className="font-bold text-[var(--theme-text)]">
                  Find your booking
                </h2>
                <p className="text-xs text-slate-500">
                  Your phone number helps us keep your booking private.
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Booking ID
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="SM-4821"
                  autoComplete="off"
                  className="mt-2 h-12 w-full rounded-[14px] border border-white/80 bg-white/70 px-4 text-sm text-slate-800 outline-none transition focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Phone
                <span className="relative mt-2 flex h-12 items-center">
                  <span className="absolute left-3 border-r border-slate-200 pr-2 text-xs font-semibold text-slate-600">
                    +977
                  </span>
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="98XXXXXXXX"
                    type="tel"
                    className="h-12 w-full rounded-[14px] border border-white/80 bg-white/70 pl-[58px] pr-4 text-sm text-slate-800 outline-none transition focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
                  />
                </span>
              </label>
            </div>
            {error && (
              <div className="mt-4">
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-rose-50/80 px-3 py-2.5 text-sm text-rose-700"
                >
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </p>
                {error.startsWith("We couldn't find") && (
                  <button
                    type="button"
                    onClick={forgotBookingId}
                    className="mt-2 text-sm font-semibold text-[#0F9D8A] underline-offset-4 hover:underline"
                  >
                    Forgot your Booking ID?
                  </button>
                )}
              </div>
            )}
            <PrimaryButton
              type="submit"
              disabled={loading}
              className="mt-5 w-full"
            >
              <Search className="h-4 w-4" />
              {loading ? "Checking..." : "CHECK STATUS"}
            </PrimaryButton>
            {recent.length > 0 && (
              <div className="mt-5 border-t border-slate-200/80 pt-4">
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  Recent bookings
                </p>
                <div className="flex flex-wrap gap-2">
                  {recent.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => void checkStatus(item.code, item.phone)}
                      className="rounded-full border border-white/80 bg-white/65 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:-translate-y-px hover:bg-white"
                    >
                      {item.code}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          {result && status && (
            <section className="mt-6 rounded-[28px] border border-white/80 bg-white/60 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Brand imageClassName="h-12 w-12" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Booking {result.booking_code}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {status.detail}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-4 py-2 text-sm font-bold capitalize ${status.style}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="my-7 grid grid-cols-3">
                {["Requested", "Confirmed", "Completed"].map((step, index) => (
                  <div key={step} className="relative flex flex-col items-center">
                    {index < 2 && (
                      <span
                        className={`absolute left-1/2 right-[-50%] top-4 h-0.5 ${
                          stepIndex > index ? "bg-[#0F9D8A]" : "bg-slate-200"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${
                        stepIndex >= index
                          ? "border-[#0F9D8A] bg-[#0F9D8A] text-white"
                          : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      {stepIndex > index ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span
                      className={`mt-2 text-[11px] font-semibold ${
                        stepIndex >= index ? "text-slate-700" : "text-slate-400"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 rounded-2xl border border-white/80 bg-white/50 p-4 sm:grid-cols-2">
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">Patient:</span>{" "}
                  {result.full_name}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Specialty:
                  </span>{" "}
                  {result.specialty}
                </p>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  {result.doctor_photo_url ? (
                    <Image
                      src={optimizedLocalImage(result.doctor_photo_url)}
                      alt=""
                      width={36}
                      height={36}
                      quality={90}
                      sizes="36px"
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A]">
                        <UserRound className="h-5 w-5" />
                    </span>
                  )}
                  <span>
                    <span className="font-semibold text-slate-800">Doctor:</span>{" "}
                    {result.doctor_name || "Clinic team"}
                  </span>
                </div>
                <p className="text-sm text-slate-600 sm:col-span-2">
                  <span className="font-semibold text-slate-800">
                    {visitType}:
                  </span>{" "}
                  {formatDate(appointmentDate)} at {formatTime(appointmentTime)}
                </p>
                {result.status === "cancelled" && result.cancel_reason && (
                  <p className="text-sm text-rose-700 sm:col-span-2">
                    <span className="font-semibold">Reason:</span>{" "}
                    {result.cancel_reason}
                  </p>
                )}
              </div>

              {result.status === "new" || result.status === "pending" ? (
                <p className="mt-4 rounded-xl bg-amber-50/75 px-4 py-3 text-sm text-amber-800">
                  We&apos;ll call or WhatsApp you soon to confirm.
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-2">
                <SecondaryButton
                  onClick={() =>
                    downloadCalendar(result, appointmentDate, appointmentTime)
                  }
                >
                  <CalendarDays className="h-4 w-4" />
                  ADD TO CALENDAR
                </SecondaryButton>
                <SecondaryButton
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin className="h-4 w-4" />
                  GET DIRECTIONS
                </SecondaryButton>
                <SecondaryButton
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi Suvida Medix, I have a question about booking ${result.booking_code}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  WHATSAPP US
                </SecondaryButton>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <Clock3 className="h-4 w-4 text-[#0F9D8A]" />
                Keep your Booking ID to check your status again.
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer clinic={clinic} />
    </>
  );
}
