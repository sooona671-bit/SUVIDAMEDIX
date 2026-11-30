"use client";

import { CalendarDays, Check, CircleAlert, MessageCircle, PhoneCall } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ClinicSettings, Doctor, Specialty } from "@/lib/content";
import { supabase } from "@/lib/supabase";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

type BookingProps = {
  specialties?: Specialty[];
  doctors?: Doctor[];
  clinic?: ClinicSettings | null;
};
type Summary = {
  code: string;
  fullName: string;
  specialty: string;
  doctor: string;
  date: string;
  time: string;
};
const fallbackTimes = [
  "09:00",
  "09:15",
  "09:30",
  "09:45",
  "10:00",
  "10:15",
  "10:30",
  "10:45",
  "11:00",
  "11:15",
  "11:30",
  "11:45",
  "13:00",
  "13:15",
  "13:30",
  "13:45",
  "14:00",
  "14:15",
  "14:30",
  "14:45",
  "15:00",
  "15:15",
  "15:30",
  "15:45",
  "16:00",
  "16:15",
  "16:30",
  "16:45",
];
const weekdayOrder = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
function worksOnDate(days: string | null | undefined, date: string) {
  if (!days || !date) return true;
  const day = weekdayOrder[new Date(`${date}T12:00:00`).getDay()];
  return days.split(",").some((value) => {
    const parts = value
      .trim()
      .toLowerCase()
      .split(/\s*[-–]\s*/)
      .map((item) => item.slice(0, 3));
    if (parts.length === 1) return parts[0] === day;
    const start = weekdayOrder.indexOf(parts[0]);
    const end = weekdayOrder.indexOf(parts[1]);
    if (start < 0 || end < 0) return true;
    return start <= end
      ? weekdayOrder.slice(start, end + 1).includes(day)
      : [
          ...weekdayOrder.slice(start),
          ...weekdayOrder.slice(0, end + 1),
        ].includes(day);
  });
}

export function Booking({
  specialties: initialSpecialties = [],
  doctors: initialDoctors = [],
  clinic,
}: BookingProps) {
  const [specialties, setSpecialties] =
    useState<Specialty[]>(initialSpecialties);
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [closedDates, setClosedDates] = useState<string[]>([]);
  const [bookingOpen, setBookingOpen] = useState(clinic?.booking_open ?? true);
  const [specialty, setSpecialty] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [booked, setBooked] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  useEffect(() => {
    if (!supabase) return;
    void Promise.all([
      supabase
        .from("specialties")
        .select("id,name,subtitle,icon,display_order")
        .order("display_order"),
      supabase
        .from("doctors")
        .select(
          "id,name,title,department,description,photo_url,display_order,available_days,start_time,end_time,slot_minutes,max_patients_per_slot,is_available",
        )
        .eq("is_active", true)
        .eq("is_available", true)
        .order("display_order"),
      supabase.from("closed_dates").select("closed_date"),
      supabase
        .from("clinic_settings")
        .select("booking_open")
        .eq("id", 1)
        .maybeSingle(),
    ]).then(([s, d, c, settings]) => {
      if (s.data?.length) setSpecialties(s.data as Specialty[]);
      if (d.data?.length) setDoctors(d.data as Doctor[]);
      setClosedDates((c.data ?? []).map((item) => item.closed_date));
      if (settings.data) setBookingOpen(settings.data.booking_open);
    });
  }, []);
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<
        string | { department: string; doctorId?: string }
      >).detail;
      setSpecialty(typeof detail === "string" ? detail : detail.department);
      if (typeof detail !== "string" && detail.doctorId) {
        const doctorId = detail.doctorId;
        window.setTimeout(() => setDoctorId(doctorId), 0);
      }
      document
        .getElementById("booking")
        ?.scrollIntoView({ behavior: "smooth" });
    };
    window.addEventListener("booking:prefill-specialty", handler);
    return () =>
      window.removeEventListener("booking:prefill-specialty", handler);
  }, []);
  useEffect(() => {
    const requestedDoctorId = new URLSearchParams(window.location.search).get(
      "doctorId",
    );
    const requestedDoctor = doctors.find(
      (item) => item.id === requestedDoctorId && item.is_available !== false,
    );
    if (!requestedDoctor) return;
    setSpecialty(requestedDoctor.department ?? "");
    window.setTimeout(() => setDoctorId(requestedDoctor.id), 0);
  }, [doctors]);
  const matchingDoctors = useMemo(
    () =>
      doctors.filter(
        (item) =>
          item.is_available !== false &&
          (!specialty ||
            (item.department ?? "").toLowerCase() ===
              (specialty ?? "").toLowerCase()),
      ),
    [doctors, specialty],
  );
  const selectedDoctor = doctors.find((item) => item.id === doctorId);
  const doctorWorksOnDate = worksOnDate(selectedDoctor?.available_days, date);
  const times = useMemo(() => {
    if (!selectedDoctor?.start_time || !selectedDoctor.end_time)
      return fallbackTimes.filter((item) => !booked.includes(item));
    const result: string[] = [];
    const [sh, sm] = selectedDoctor.start_time.split(":").map(Number);
    const [eh, em] = selectedDoctor.end_time.split(":").map(Number);
    for (
      let minutes = sh * 60 + sm;
      minutes < eh * 60 + em;
      minutes += selectedDoctor.slot_minutes || 15
    )
      result.push(
        `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`,
      );
    return result.filter((item) => !booked.includes(item));
  }, [selectedDoctor, booked]);
  useEffect(() => {
    setDoctorId("");
    setTime("");
  }, [specialty]);
  useEffect(() => {
    const load = async () => {
      setBooked([]);
      if (!date || !doctorId || !supabase) return;
      const { data } = await supabase.rpc("get_booked_slots", {
        p_doctor_id: doctorId,
        p_date: date,
      });
      const capacity = selectedDoctor?.max_patients_per_slot || 1;
      setBooked(
        (data ?? [])
          .filter(
            (item: { booked_count: number }) => item.booked_count >= capacity,
          )
          .map((item: { preferred_time: string }) =>
            item.preferred_time.slice(0, 5),
          ),
      );
    };
    void load();
  }, [date, doctorId, selectedDoctor]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get("full_name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const honeypot = String(form.get("website") ?? "");
    if (honeypot) return;
    if (!fullName) return setError("Please enter your full name.");
    if (
      !/^\+977\s?9[678]\d{8}$/.test(
        phone.replace(/[()-]/g, "").replace(/\s+/g, " "),
      )
    )
      return setError(
        "Please enter a valid Nepal mobile number, for example +977 98XXXXXXXX.",
      );
    if (email && !/^\S+@\S+\.\S+$/.test(email))
      return setError("Please enter a valid email address.");
    if (!specialty || !date || !time)
      return setError(
        "Please select a specialty, date, and available time slot.",
      );
    if (date < today) return setError("Please choose today or a future date.");
    if (closedDates.includes(date))
      return setError("That date is closed. Please choose another date.");
    if (selectedDoctor && !doctorWorksOnDate)
      return setError("That doctor is not available on the selected day.");
    const last = Number(
      window.localStorage.getItem(`suvida-booking-${phone}`) || 0,
    );
    if (Date.now() - last < 60_000)
      return setError(
        "Please wait a minute before submitting another request.",
      );
    if (!supabase)
      return setError(
        "We are unable to connect right now. Please try again shortly.",
      );
    setLoading(true);
    const code = `SM-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await supabase.from("appointments").insert({
      booking_code: code,
      full_name: fullName,
      phone,
      email: email || null,
      specialty,
      doctor_id: doctorId || null,
      preferred_date: date,
      preferred_time: time,
      notes: String(form.get("notes") ?? "").trim() || null,
      status: "new",
    });
    setLoading(false);
    if (result.error)
      return setError(
        "We could not submit your request. Please try again or call the clinic.",
      );
    void fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "new_booking",
        booking: {
          booking_code: code,
          full_name: fullName,
          phone,
          email: email || null,
          specialty,
          doctor_name: selectedDoctor?.name || null,
          preferred_date: date,
          preferred_time: time,
          notes: String(form.get("notes") ?? "").trim() || null,
        },
        clinic,
      }),
    }).catch((notificationError) => {
      console.error(
        "[Email] New booking notification request failed:",
        notificationError,
      );
    });
    window.localStorage.setItem(`suvida-booking-${phone}`, String(Date.now()));
    setSummary({
      code,
      fullName,
      specialty,
      doctor: selectedDoctor?.name || "Clinic team",
      date,
      time,
    });
    (event.currentTarget as HTMLFormElement).reset();
    setSpecialty("");
    setDoctorId("");
    setDate("");
    setTime("");
  };
  if (!bookingOpen)
    return (
      <section id="booking" className="bg-slate-900 py-24 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <CalendarDays className="mx-auto h-10 w-10 text-teal-400" />
          <h2 className="mt-4 text-3xl font-bold">
            Online booking is temporarily closed
          </h2>
          <p className="mt-3 text-slate-300">
            Please call the clinic and our coordination team will help arrange
            your visit.
          </p>
          {clinic?.phone && (
            <PrimaryButton href={`tel:${clinic.phone}`} className="mt-6">
              {clinic.phone}
            </PrimaryButton>
          )}
        </div>
      </section>
    );
  return (
    <section
      id="booking"
      className="relative overflow-hidden bg-slate-900 py-24 text-white"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 lg:px-14">
        {summary ? (
          <Success summary={summary} clinic={clinic} />
        ) : (
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-teal-400">
                Seamless Reservations
              </span>
              <h2 className="mt-2 text-3xl font-bold leading-tight md:text-5xl">
                Request your visit with our specialists.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                Choose a specialty, doctor, date, and available time. The clinic
                will confirm your appointment shortly.
              </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-slate-200">
            {clinic?.phone && <a href={`tel:${clinic.phone.replace(/\D/g, "")}`} className="inline-flex items-center gap-2 hover:underline"><PhoneCall className="h-4 w-4" />Prefer to call? {clinic.phone}</a>}
            {clinic?.whatsapp_number && <a href={`https://wa.me/${clinic.whatsapp_number.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:underline"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
          </div>
            </div>
            <form
              onSubmit={submit}
              noValidate
              className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl lg:col-span-7 lg:p-10"
            >
              <div className="absolute -left-[10000px]" aria-hidden="true">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  name="full_name"
                  label="Full Name"
                  placeholder="Your full name"
                  required
                />
                <Field
                  name="phone"
                  label="Phone"
                  placeholder="+977 98XXXXXXXX"
                  type="tel"
                  required
                />
                <Field
                  name="email"
                  label="Email (optional)"
                  placeholder="you@example.com"
                  type="email"
                />
              </div>
              <Select
                label="Specialty"
                value={specialty}
                onChange={setSpecialty}
                options={specialties.map((item) => item.name)}
              />
              <Select
                label="Doctor (optional)"
                value={doctorId}
                onChange={setDoctorId}
                options={matchingDoctors.map((item) => item.id)}
                labels={Object.fromEntries(
                  matchingDoctors.map((item) => [item.id, item.name]),
                )}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  name="preferred_date"
                  label="Date"
                  type="date"
                  min={today}
                  value={date}
                  onChange={setDate}
                  disabled={false}
                />
                <Select
                  label="Available time"
                  value={time}
                  onChange={setTime}
                  options={times}
                  labels={Object.fromEntries(times.map((item) => [item, item]))}
                  disabled={
                    !date || closedDates.includes(date) || !doctorWorksOnDate
                  }
                />
              </div>
              {date && closedDates.includes(date) && (
                <p className="text-xs text-amber-300">
                  This date is closed. Please choose another date.
                </p>
              )}
              {date && selectedDoctor && !doctorWorksOnDate && (
                <p className="text-xs text-amber-300">
                  This doctor is not available on the selected day.
                </p>
              )}
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                Notes
                <textarea
                  name="notes"
                  rows={3}
                  className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder-slate-500"
                />
              </label>
              {error && (
                <p
                  role="alert"
                  className="flex items-center gap-2 text-xs text-rose-300"
                >
                  <CircleAlert className="h-4 w-4" />
                  {error}
                </p>
              )}
              <PrimaryButton
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading ? "Sending request..." : "Confirm & Request Booking"}
              </PrimaryButton>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
function Success({
  summary,
  clinic,
}: {
  summary: Summary;
  clinic?: ClinicSettings | null;
}) {
  const whatsapp = clinic?.whatsapp_number?.replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hello, I would like to check booking ${summary.code}.`,
  );
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-teal-400/20 bg-white/5 p-8 text-center">
      <Check className="mx-auto h-12 w-12 rounded-full bg-teal-500 p-2 text-slate-950" />
      <h2 className="mt-5 text-3xl font-bold">
        Your request has been received
      </h2>
      <p className="mt-2 text-slate-300">
        The clinic will confirm your appointment shortly
      </p>
      <div className="my-7 rounded-2xl bg-slate-950/50 p-5 text-left text-sm">
        <p className="text-xs uppercase tracking-widest text-teal-300">
          Booking ID
        </p>
        <p className="mt-1 text-2xl font-bold">{summary.code}</p>
        <p className="mt-4">
          {summary.fullName} · {summary.specialty}
        </p>
        <p>
          {summary.doctor} · {summary.date} at {summary.time}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <SecondaryButton
          href={`/booking-status?code=${summary.code}`}
        >
          Check booking status
        </SecondaryButton>
        {whatsapp && (
          <SecondaryButton
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/${whatsapp}?text=${message}`}
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
function Select({
  label,
  value,
  onChange,
  options,
  labels,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  labels?: Record<string, string>;
  disabled?: boolean;
}) {
  return (
    <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="mt-1.5 w-full rounded-xl border border-white/20 bg-slate-800 px-4 py-2.5 text-sm normal-case tracking-normal text-white disabled:opacity-50"
      >
        <option value="">
          {disabled ? "Unavailable" : `Select ${label.toLowerCase()}`}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] || option}
          </option>
        ))}
      </select>
    </label>
  );
}
function Field({
  name,
  label,
  placeholder,
  type = "text",
  required,
  min,
  value,
  onChange,
  disabled,
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  min?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
      {label}
      <input
        name={name}
        required={required}
        type={type}
        min={min}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm normal-case tracking-normal text-white placeholder-slate-500 disabled:opacity-50"
      />
    </label>
  );
}
