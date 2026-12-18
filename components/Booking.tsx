"use client";

import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  LoaderCircle,
  Mail,
  MessageCircle,
  Phone,
  Stethoscope,
  User,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ClinicSettings, Doctor, Specialty } from "@/lib/content";
import { supabase } from "@/lib/supabase";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";
import { LogoWatermark } from "@/components/ui/LogoWatermark";
import { Brand } from "@/components/Brand";
import {
  readRecentBookings,
  saveRecentBooking,
  type RecentBooking,
} from "@/lib/recent-bookings";
import { formatDoctorName } from "@/lib/doctors";
import { notify } from "@/lib/notify";

type BookingProps = {
  specialties?: Specialty[];
  doctors?: Doctor[];
  clinic?: ClinicSettings | null;
};
type Summary = {
  code: string;
  fullName: string;
  phone: string;
  email: string | null;
  emailSent: boolean;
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
  const [activeTimeGroup, setActiveTimeGroup] = useState<
    "morning" | "afternoon" | "evening"
  >("morning");
  const [showAllTimes, setShowAllTimes] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [booked, setBooked] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [canScrollDatesLeft, setCanScrollDatesLeft] = useState(false);
  const [canScrollDatesRight, setCanScrollDatesRight] = useState(false);
  const [visibleDateLabel, setVisibleDateLabel] = useState(
    new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
      new Date(),
    ),
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [copied, setCopied] = useState(false);
  const [sectionVisible, setSectionVisible] = useState(false);
  const [recentBooking, setRecentBooking] = useState<RecentBooking | null>(
    null,
  );
  const [recentBannerDismissed, setRecentBannerDismissed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const dateStripRef = useRef<HTMLDivElement>(null);
  const nativeDateInputRef = useRef<HTMLInputElement>(null);
  const datePillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragStartXRef = useRef<number | null>(null);
  const dragScrollLeftRef = useRef(0);
  const draggedRef = useRef(false);
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSectionVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    try {
      setRecentBooking(readRecentBookings()[0] ?? null);
    } catch (storageError) {
      console.error("[Booking] Could not read recent bookings:", storageError);
    }
  }, []);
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
  const dateOptions = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => {
        const day = new Date(`${today}T12:00:00`);
        day.setDate(day.getDate() + index);
        const value = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
        return {
          value,
          day,
          weekday: new Intl.DateTimeFormat("en", { weekday: "short" })
            .format(day)
            .toUpperCase(),
          dayNumber: new Intl.DateTimeFormat("en", { day: "numeric" }).format(
            day,
          ),
          month: new Intl.DateTimeFormat("en", { month: "short" }).format(day),
          closed:
            closedDates.includes(value) ||
            !worksOnDate(selectedDoctor?.available_days, value),
        };
      }),
    [today, closedDates, selectedDoctor?.available_days],
  );
  const updateDateStrip = () => {
    const strip = dateStripRef.current;
    if (!strip) return;
    setCanScrollDatesLeft(strip.scrollLeft > 2);
    setCanScrollDatesRight(
      strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2,
    );
    const firstVisible = dateOptions.find((option) => {
      const pill = datePillRefs.current[option.value];
      return (
        pill &&
        pill.getBoundingClientRect().right >
          strip.getBoundingClientRect().left + 2
      );
    });
    if (firstVisible) {
      const stripRect = strip.getBoundingClientRect();
      const lastVisible = [...dateOptions].reverse().find((option) => {
        const pill = datePillRefs.current[option.value];
        return pill && pill.getBoundingClientRect().left < stripRect.right - 2;
      });
      const firstMonth = new Intl.DateTimeFormat("en", {
        month: "long",
        year: "numeric",
      }).format(firstVisible.day);
      const lastMonth = lastVisible
        ? new Intl.DateTimeFormat("en", {
            month: "short",
            year: "numeric",
          }).format(lastVisible.day)
        : firstMonth;
      if (
        firstVisible.day.getMonth() === lastVisible?.day.getMonth() &&
        firstVisible.day.getFullYear() === lastVisible?.day.getFullYear()
      ) {
        setVisibleDateLabel(firstMonth);
      } else {
        const lastLabel = lastMonth.replace(/^\w+\s/, "");
        setVisibleDateLabel(
          firstVisible.day.getFullYear() === lastVisible?.day.getFullYear()
            ? `${new Intl.DateTimeFormat("en", { month: "short" }).format(firstVisible.day)} – ${new Intl.DateTimeFormat("en", { month: "short" }).format(lastVisible?.day)} ${lastLabel}`
            : `${new Intl.DateTimeFormat("en", { month: "short" }).format(firstVisible.day)} ${firstVisible.day.getFullYear()} – ${lastMonth}`,
        );
      }
    }
  };
  const chooseDate = (value: string) => {
    setDate(value);
    setTime("");
    setActiveTimeGroup("morning");
    setShowAllTimes(false);
    setFieldErrors((current) => ({ ...current, date: "", time: "" }));
  };
  const scrollDates = (direction: -1 | 1) => {
    const strip = dateStripRef.current;
    if (!strip) return;
    const pill = datePillRefs.current[dateOptions[0]?.value || ""];
    const step = (pill?.offsetWidth || 56) + 8;
    strip.scrollBy({ left: direction * step * 4, behavior: "smooth" });
  };
  const focusDatePill = (currentValue: string, direction: -1 | 1) => {
    const enabled = dateOptions.filter((option) => !option.closed);
    const currentIndex = enabled.findIndex(
      (option) => option.value === currentValue,
    );
    const next = enabled[Math.max(0, Math.min(enabled.length - 1, currentIndex + direction))];
    if (!next) return;
    datePillRefs.current[next.value]?.focus();
    datePillRefs.current[next.value]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  };
  useEffect(() => {
    updateDateStrip();
    const strip = dateStripRef.current;
    if (!strip) return;
    const onResize = () => updateDateStrip();
    window.addEventListener("resize", onResize);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(onResize);
    observer?.observe(strip);
    if (strip.parentElement) observer?.observe(strip.parentElement);
    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [dateOptions]);
  useEffect(() => {
    if (!date) return;
    datePillRefs.current[date]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }, [date]);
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
  const timeGroups = useMemo(() => {
    const groups = {
      morning: times.filter((slot) => Number(slot.slice(0, 2)) < 12),
      afternoon: times.filter((slot) => {
        const hour = Number(slot.slice(0, 2));
        return hour >= 12 && hour <= 16;
      }),
      evening: times.filter((slot) => Number(slot.slice(0, 2)) > 16),
    };
    return (Object.entries(groups) as [
      "morning" | "afternoon" | "evening",
      string[],
    ][]).filter(([, slots]) => slots.length > 0);
  }, [times]);
  const activeSlots =
    timeGroups.find(([group]) => group === activeTimeGroup)?.[1] || [];
  useEffect(() => {
    if (!timeGroups.some(([group]) => group === activeTimeGroup)) {
      setActiveTimeGroup(timeGroups[0]?.[0] || "morning");
      setShowAllTimes(false);
    }
  }, [activeTimeGroup, timeGroups]);
  useEffect(() => {
    setDoctorId("");
    setTime("");
    setActiveTimeGroup("morning");
    setShowAllTimes(false);
  }, [specialty]);
  useEffect(() => {
    const load = async () => {
      setBooked([]);
      if (!date || !doctorId || !supabase) {
        setLoadingSlots(false);
        return;
      }
      setLoadingSlots(true);
      try {
        const { data, error } = await supabase.rpc("get_booked_slots", {
          p_doctor_id: doctorId,
          p_date: date,
        });
        if (error) {
          console.error("[Booking] Could not load booked time slots:", error);
          notify.error("Could not load available times.", {
            description: error.message,
          });
          return;
        }
        const capacity = selectedDoctor?.max_patients_per_slot || 1;
        setBooked(
          (data ?? [])
            .filter(
              (item: { booked_count: number }) =>
                item.booked_count >= capacity,
            )
            .map((item: { preferred_time: string }) =>
              item.preferred_time.slice(0, 5),
            ),
        );
      } finally {
        setLoadingSlots(false);
      }
    };
    void load();
  }, [date, doctorId, selectedDoctor]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get("full_name") ?? "").trim();
    const phoneEntry = String(form.get("phone") ?? "").trim();
    const phone = phoneEntry.startsWith("+977")
      ? phoneEntry
      : `+977 ${phoneEntry}`;
    const email = String(form.get("email") ?? "").trim();
    const honeypot = String(form.get("website") ?? "");
    if (honeypot) return;
    const nextFieldErrors: Record<string, string> = {};
    if (!fullName) nextFieldErrors.full_name = "Please enter your full name.";
    if (
      !/^\+977\s?9[678]\d{8}$/.test(
        phone.replace(/[()-]/g, "").replace(/\s+/g, " "),
      )
    )
      nextFieldErrors.phone =
        "Enter a valid Nepal mobile number with 10 digits.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      nextFieldErrors.email = "Enter a valid email address.";
    if (!specialty) nextFieldErrors.specialty = "Choose a specialty.";
    if (!date) nextFieldErrors.date = "Choose a date.";
    if (!time) nextFieldErrors.time = "Choose an available time.";
    if (date < today) nextFieldErrors.date = "Choose today or a future date.";
    if (closedDates.includes(date))
      nextFieldErrors.date = "This date is closed. Please choose another.";
    if (selectedDoctor && !doctorWorksOnDate)
      nextFieldErrors.date =
        "This doctor is not available on the selected day.";
    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors);
      notify.error("Please check your appointment details.", {
        description: Object.values(nextFieldErrors)[0],
      });
      return;
    }
    const last = Number(
      window.localStorage.getItem(`suvida-booking-${phone}`) || 0,
    );
    if (Date.now() - last < 60_000)
      return notify.error("Please wait before submitting again.", {
        description:
          "You can submit another appointment request in about a minute.",
      });
    if (!supabase)
      return notify.error("We could not connect right now.", {
        description: "Please try again shortly or call the clinic.",
      });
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
    if (result.error) {
      setLoading(false);
      return notify.error("We could not submit your request.", {
        description: result.error.message,
      });
    }
    let emailSent = false;
    try {
      const notificationResponse = await fetch("/api/notifications", {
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
      });
      const notification = (await notificationResponse.json()) as {
        patientEmailSent?: boolean;
        error?: string;
      };
      emailSent = notification.patientEmailSent === true;
      if (email && !emailSent) {
        console.error(
          "[Email] Booking was saved but the patient email was not sent:",
          notification.error || notificationResponse.statusText,
        );
        notify.error("Your request was received, but the email could not be sent.", {
          description:
            notification.error || "Please save your Booking ID shown below.",
        });
      }
    } catch (notificationError) {
      console.error(
        "[Email] Booking was saved but the notification request failed:",
        notificationError,
      );
      if (email)
        notify.error("Your request was received, but the email could not be sent.", {
          description:
            notificationError instanceof Error
              ? notificationError.message
              : "Please save your Booking ID shown below.",
        });
    }
    setLoading(false);
    try {
      window.localStorage.setItem(`suvida-booking-${phone}`, String(Date.now()));
    } catch (storageError) {
      console.error("[Booking] Could not update booking cooldown:", storageError);
    }
    const bookingSummary: Summary = {
      code,
      fullName,
      phone,
      email: email || null,
      emailSent,
      specialty,
      doctor: selectedDoctor?.name || "Clinic team",
      date,
      time,
    };
    setSummary(bookingSummary);
    notify.success("Request sent", {
      description: `Your Booking ID is ${code}.`,
    });
    try {
      setRecentBooking(
        saveRecentBooking({
          code,
          phone,
          name: fullName,
          date,
          time,
          doctor: bookingSummary.doctor,
        })[0],
      );
    } catch (storageError) {
      console.error("[Booking] Could not save recent booking:", storageError);
    }
    (event.currentTarget as HTMLFormElement).reset();
    setSpecialty("");
    setDoctorId("");
    setDate("");
    setTime("");
  };
  const phoneNumber =
    clinic?.appointment_phone || clinic?.phone || "+977 974-3622500";
  const whatsappNumber =
    clinic?.whatsapp_number || clinic?.appointment_phone || "+977 974-3622500";
  const whatsapp = whatsappNumber.replace(/\D/g, "");
  const bookingSection = (
    <section
      ref={sectionRef}
      id="booking"
      className="relative isolate overflow-clip bg-white/20 py-16 text-[var(--theme-text)] md:py-24"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-10 -z-30 overflow-hidden blur-[40px]"
      >
        <Image
          src="/images/hero-main.webp"
          alt=""
          fill
          quality={90}
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-gradient-to-br from-white/85 via-white/80 to-emerald-50/80"
      />
      <div
        aria-hidden="true"
        className="absolute -left-20 top-20 -z-10 h-72 w-72 rounded-full bg-[#0F9D8A]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-20 bottom-10 -z-10 h-80 w-80 rounded-full bg-sky-200/25 blur-3xl"
      />
      <LogoWatermark side="left" />
      <div
        className={`booking-enter relative z-[1] mx-auto max-w-[1440px] px-6 transition-all duration-700 ease-out lg:px-14 ${
          sectionVisible ? "booking-enter-visible" : ""
        }`}
      >
        {bookingOpen ? (
          <div className="grid w-full min-w-0 max-w-full items-start gap-8 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-14">
            {recentBooking && !recentBannerDismissed && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/65 px-4 py-3 shadow-sm backdrop-blur-xl lg:col-span-2">
                <a
                  href={`/booking-status?code=${encodeURIComponent(recentBooking.code)}`}
                  className="text-sm font-semibold text-slate-700 transition hover:text-[#0F9D8A]"
                >
                  Your recent booking {recentBooking.code} · Check status
                  <ArrowRight className="ml-1 inline h-4 w-4" />
                </a>
                <button
                  type="button"
                  aria-label="Dismiss recent booking"
                  onClick={() => setRecentBannerDismissed(true)}
                  className="rounded-full px-2 py-1 text-lg leading-none text-slate-500 transition hover:bg-white"
                >
                  ×
                </button>
              </div>
            )}
            <div className="min-w-0 lg:pt-8">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#0F9D8A]">
                BOOK A VISIT
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[var(--theme-text)] md:text-5xl">
                Let&apos;s take care of you.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 md:text-base">
                Tell us what you need and pick a time that suits you. Our team
                will call or WhatsApp you to confirm, usually within a few
                hours.
              </p>
              <div className="relative mt-8 space-y-5">
                <span
                  aria-hidden="true"
                  className="absolute bottom-5 left-[17px] top-5 w-px bg-[var(--theme-border)]"
                />
                {[
                  "Choose a specialty or doctor",
                  "Pick a date and time",
                  "We confirm by call or WhatsApp",
                ].map((step, index) => (
                  <div key={step} className="relative flex items-center gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/65 text-sm font-bold text-[#0F9D8A] shadow-sm backdrop-blur-md">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-700">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-8 hidden lg:block">
                <ContactCard
                  phone={phoneNumber}
                  whatsapp={whatsapp}
                />
              </div>
              <div className="mt-7 hidden flex-wrap gap-x-5 gap-y-3 lg:flex">
                <TrustPoint>No booking fee</TrustPoint>
                <TrustPoint>Same-day slots available</TrustPoint>
                <TrustPoint>Your details stay private</TrustPoint>
              </div>
            </div>

            <div className="booking-form-card relative w-full min-w-0 max-w-full rounded-[28px] border border-white/80 bg-white/60 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl before:pointer-events-none before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-white/90 before:content-[''] sm:p-7 md:p-8">
              {summary ? (
                <Success
                  summary={summary}
                  whatsapp={whatsapp}
                  copied={copied}
                  setCopied={setCopied}
                />
              ) : (
                <form onSubmit={submit} noValidate className="relative w-full min-w-0 max-w-full space-y-6">
                  <div className="absolute -left-[10000px]" aria-hidden="true">
                    <label>
                      Website
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 border-b border-slate-200/80 pb-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/60 shadow-sm backdrop-blur-md">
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
                      <h3 className="text-lg font-bold text-[var(--theme-text)]">
                        Book your visit
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Takes less than a minute
                      </p>
                    </div>
                  </div>

                  <FormGroup title="Your details">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        name="full_name"
                        label="Full name"
                        placeholder="Your full name"
                        icon={User}
                        required
                        error={fieldErrors.full_name}
                        onInput={() =>
                          setFieldErrors((current) => ({
                            ...current,
                            full_name: "",
                          }))
                        }
                      />
                      <Field
                        name="phone"
                        label="Phone"
                        placeholder="98XXXXXXXX"
                        type="tel"
                        icon={Phone}
                        prefix="+977"
                        required
                        error={fieldErrors.phone}
                        onInput={() =>
                          setFieldErrors((current) => ({
                            ...current,
                            phone: "",
                          }))
                        }
                      />
                      <Field
                        name="email"
                        label="Email (optional)"
                        placeholder="you@example.com"
                        type="email"
                        icon={Mail}
                        helper="Add your email to receive your Booking ID and confirmation."
                        error={fieldErrors.email}
                        onInput={() =>
                          setFieldErrors((current) => ({
                            ...current,
                            email: "",
                          }))
                        }
                      />
                    </div>
                  </FormGroup>

                  <FormGroup title="Your visit">
                    <div className="grid w-full min-w-0 max-w-full grid-cols-1 gap-4 sm:grid-cols-2">
                      <Select
                        label="Specialty"
                        value={specialty}
                        onChange={(value) => {
                          setSpecialty(value);
                          setFieldErrors((current) => ({
                            ...current,
                            specialty: "",
                            time: "",
                          }));
                        }}
                        options={specialties.map((item) => item.name)}
                        icon={Stethoscope}
                        error={fieldErrors.specialty}
                      />
                      <Select
                        label="Doctor (optional)"
                        value={doctorId}
                        onChange={(value) => {
                          setDoctorId(value);
                          setTime("");
                          setActiveTimeGroup("morning");
                          setShowAllTimes(false);
                        }}
                        options={matchingDoctors.map((item) => item.id)}
                        labels={Object.fromEntries(
                          matchingDoctors.map((item) => [
                            item.id,
                            formatDoctorName(item.name),
                          ]),
                        )}
                        icon={UserRound}
                      />
                    </div>
                  </FormGroup>

                  <FormGroup
                    title="Date & time"
                    className="booking-date-time-group"
                  >
                    <input type="hidden" name="preferred_date" value={date} />
                    <input
                      ref={nativeDateInputRef}
                      type="date"
                      min={today}
                      value={date}
                      aria-label="Choose another appointment date"
                      onChange={(event) => chooseDate(event.target.value)}
                      className="sr-only"
                    />
                    <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
                      <span className="truncate text-sm font-semibold text-slate-800">
                        {visibleDateLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const picker = nativeDateInputRef.current;
                          if (picker && typeof picker.showPicker === "function") {
                            picker.showPicker();
                          } else {
                            setShowDatePicker((value) => !value);
                          }
                        }}
                        className="shrink-0 text-xs font-semibold text-[#0F9D8A] underline-offset-4 transition hover:underline"
                      >
                        Pick another date
                      </button>
                    </div>
                    <div className="booking-date-strip-wrap relative w-full min-w-0 max-w-full">
                      <button
                        type="button"
                        aria-label="Scroll to earlier dates"
                        onClick={() => scrollDates(-1)}
                        className={`booking-date-arrow booking-date-arrow-left ${
                          canScrollDatesLeft ? "" : "is-hidden"
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <div
                        ref={dateStripRef}
                        className="booking-date-strip no-scrollbar flex w-full min-w-0 max-w-full snap-x snap-proximity gap-2 overflow-x-auto overflow-y-hidden scroll-smooth px-1 pb-2"
                        onScroll={updateDateStrip}
                        onWheel={(event) => {
                          const distance = event.shiftKey
                            ? event.deltaY || event.deltaX
                            : Math.abs(event.deltaY) > Math.abs(event.deltaX)
                              ? event.deltaY
                              : event.deltaX;
                          if (distance) {
                            event.preventDefault();
                            dateStripRef.current?.scrollBy({
                              left: distance,
                              behavior: "auto",
                            });
                          }
                        }}
                        onMouseDown={(event) => {
                          if (event.button !== 0 || !dateStripRef.current) return;
                          event.preventDefault();
                          dragStartXRef.current = event.clientX;
                          dragScrollLeftRef.current =
                            dateStripRef.current.scrollLeft;
                          draggedRef.current = false;
                        }}
                        onMouseMove={(event) => {
                          if (
                            dragStartXRef.current === null ||
                            !dateStripRef.current ||
                            (event.buttons & 1) !== 1
                          )
                            return;
                          const distance = event.clientX - dragStartXRef.current;
                          if (Math.abs(distance) > 4) draggedRef.current = true;
                          dateStripRef.current.scrollLeft =
                            dragScrollLeftRef.current - distance;
                        }}
                        onMouseUp={() => {
                          dragStartXRef.current = null;
                        }}
                        onMouseLeave={() => {
                          dragStartXRef.current = null;
                        }}
                      >
                        {dateOptions.map((option) => (
                          <button
                            key={option.value}
                            ref={(element) => {
                              datePillRefs.current[option.value] = element;
                            }}
                            type="button"
                            disabled={option.closed}
                            aria-label={`${option.value === today ? "Today, " : ""}${new Intl.DateTimeFormat("en", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                            }).format(option.day)}${option.closed ? ", off" : ""}`}
                            aria-pressed={date === option.value}
                            onClick={() => {
                              if (draggedRef.current) {
                                draggedRef.current = false;
                                return;
                              }
                              chooseDate(option.value);
                            }}
                            onKeyDown={(event) => {
                              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                              event.preventDefault();
                              focusDatePill(
                                option.value,
                                event.key === "ArrowRight" ? 1 : -1,
                              );
                            }}
                            className={`booking-date-pill relative flex h-[68px] w-[60px] shrink-0 snap-start flex-col items-center justify-center rounded-[18px] border text-center transition-all duration-200 motion-reduce:transition-none ${
                              option.closed
                                ? "cursor-not-allowed border-slate-100 bg-slate-100/70 text-slate-400 opacity-55"
                                : date === option.value
                                  ? "booking-date-pill-selected z-[1] scale-[1.04] border-[var(--theme-primary)] bg-[var(--theme-primary)] text-white shadow-md"
                                  : "border-white/80 bg-white/60 text-slate-700 shadow-sm backdrop-blur-md hover:border-[#0F9D8A]/50 hover:bg-white"
                            }`}
                          >
                            <span
                              className={`text-[11px] uppercase leading-none ${
                                date === option.value
                                  ? "font-medium text-white/75"
                                  : option.value === today && !option.closed
                                    ? "font-semibold tracking-wide text-[#0F9D8A]"
                                  : "font-medium text-slate-500"
                              }`}
                            >
                              {option.closed
                                ? option.weekday
                                : option.value === today
                                  ? "TODAY"
                                  : option.weekday}
                            </span>
                            <span className="mt-1.5 text-[20px] font-semibold leading-none">
                              {option.dayNumber}
                            </span>
                            {option.value === today && !option.closed && (
                              <span className="mt-1 h-0.5 w-5 rounded-full bg-[#0F9D8A]" />
                            )}
                            <span
                              className={`mt-1 text-[11px] leading-none ${
                                date === option.value
                                  ? "text-white/75"
                                  : "text-slate-500"
                              }`}
                            >
                              {option.closed ? "Off" : option.month}
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        aria-label="Scroll to later dates"
                        onClick={() => scrollDates(1)}
                        className={`booking-date-arrow booking-date-arrow-right ${
                          canScrollDatesRight ? "" : "is-hidden"
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                    {showDatePicker && (
                      <label className="block text-xs font-medium text-slate-600">
                        Choose any date
                        <input
                          type="date"
                          min={today}
                          value={date}
                          onChange={(event) => chooseDate(event.target.value)}
                          className="mt-2 h-11 w-full rounded-xl border border-white/80 bg-white/70 px-3 text-sm text-slate-700 outline-none transition focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
                        />
                      </label>
                    )}
                    {fieldErrors.date && (
                      <p className="text-xs text-rose-700">
                        {fieldErrors.date}
                      </p>
                    )}
                    {!date ? (
                      <p className="booking-time-placeholder flex min-w-0 w-full items-center gap-2 rounded-xl border border-white/80 bg-white/55 px-4 py-3 text-sm text-slate-500">
                        <Clock3 className="h-4 w-4 shrink-0 text-[#0F9D8A]" />
                        Pick a date to see available times
                      </p>
                    ) : closedDates.includes(date) ||
                      (selectedDoctor && !doctorWorksOnDate) ? (
                      <p className="rounded-xl border border-slate-200/80 bg-white/45 px-4 py-3 text-sm text-slate-500">
                        No free slots on this day. Please choose another date.
                      </p>
                    ) : loadingSlots ? (
                      <div
                        className="booking-time-box min-w-0 max-w-full rounded-xl border border-white/70 bg-white/45 p-3"
                        role="status"
                        aria-label="Loading available times"
                      >
                        <div className="mb-3 h-9 animate-pulse rounded-full bg-slate-200/70" />
                        <div className="grid w-full min-w-0 max-w-full grid-cols-3 gap-2 sm:grid-cols-4">
                          {Array.from({ length: 8 }, (_, index) => (
                            <span
                              key={index}
                              className="h-9 animate-pulse rounded-full bg-slate-200/70"
                            />
                          ))}
                        </div>
                      </div>
                    ) : times.length ? (
                      <div className="booking-time-box min-w-0 max-w-full transition-all duration-200 motion-reduce:transition-none">
                        <div className="booking-time-tabs mb-3 grid w-full min-w-0 max-w-full grid-cols-3 gap-1.5 rounded-full border border-white/75 bg-white/45 p-1">
                          {timeGroups.map(([group, slots]) => (
                            <button
                              key={group}
                              type="button"
                              aria-pressed={activeTimeGroup === group}
                              onClick={() => {
                                setActiveTimeGroup(group);
                                setShowAllTimes(false);
                              }}
                              className={`min-w-0 rounded-full px-2 py-2 text-[11px] font-semibold capitalize transition-all duration-200 motion-reduce:transition-none ${
                                activeTimeGroup === group
                                  ? "bg-[var(--theme-primary)] text-white shadow-sm"
                                  : "text-slate-600 hover:bg-white/70"
                              }`}
                            >
                              {group} · {slots.length}
                            </button>
                          ))}
                        </div>
                        {timeGroups
                          .filter(([group]) => group === activeTimeGroup)
                          .map(([group, slots]) => (
                            <div
                              key={group}
                              className={`overflow-hidden transition-[max-height] duration-200 motion-reduce:transition-none ${
                                showAllTimes
                                  ? "max-h-[1000px]"
                                  : "max-h-[124px] lg:max-h-[80px]"
                              }`}
                            >
                              <div className="grid w-full min-w-0 max-w-full grid-cols-3 gap-2 min-[1024px]:grid-cols-4">
                                {slots
                                  .slice(0, showAllTimes ? slots.length : 8)
                                  .map((slot) => (
                                    <button
                                      key={slot}
                                      type="button"
                                      aria-pressed={time === slot}
                                      onClick={() => {
                                        setTime(slot);
                                        setFieldErrors((current) => ({
                                          ...current,
                                          time: "",
                                        }));
                                      }}
                                      className={`h-[38px] min-w-0 rounded-full border px-2 text-[13px] font-semibold transition-all duration-200 motion-reduce:transition-none hover:border-[#0F9D8A]/40 ${
                                        time === slot
                                          ? "border-[var(--theme-primary)] bg-[var(--theme-primary)] text-white shadow-sm"
                                          : "border-white/80 bg-white/60 text-slate-700 backdrop-blur-md hover:bg-white/85"
                                      }`}
                                    >
                                      {formatSlot(slot)}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          ))}
                        {activeSlots.length > 8 && (
                          <button
                            type="button"
                            onClick={() => setShowAllTimes((value) => !value)}
                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F9D8A] transition hover:underline"
                          >
                            {showAllTimes
                              ? "Show fewer"
                              : `Show all (${activeSlots.length})`}
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                showAllTimes ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}
                        {time && (
                          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                            <CheckCircle2 className="h-4 w-4 text-[#0F9D8A]" />
                            {new Intl.DateTimeFormat("en", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                            }).format(new Date(`${date}T12:00:00`))}{" "}
                            at {formatSlot(time)}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-white/70 bg-white/45 px-4 py-3 text-sm text-slate-500">
                        No free slots on this day. Please choose another date.
                      </p>
                    )}
                    {fieldErrors.time && (
                      <p className="text-xs text-rose-700">{fieldErrors.time}</p>
                    )}
                  </FormGroup>

                  <label className="block w-full min-w-0 max-w-full text-sm font-medium text-slate-700">
                    Notes (optional)
                    <textarea
                      name="notes"
                      rows={3}
                      placeholder="Anything we should know? (optional)"
                      className="mt-2 min-h-24 w-full rounded-[14px] border border-white/80 bg-white/70 px-4 py-3 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
                    />
                  </label>
                  <div className="w-full min-w-0 max-w-full">
                    <PrimaryButton
                      type="submit"
                      disabled={loading}
                      className="w-full"
                    >
                      {loading ? (
                        <>
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                          Sending request...
                        </>
                      ) : (
                        <>
                          REQUEST APPOINTMENT
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </PrimaryButton>
                    <p className="mt-3 text-center text-xs text-slate-500">
                      We&apos;ll confirm your visit by call or WhatsApp.
                    </p>
                    <a
                      href="/booking-status"
                      className="mt-2 block text-center text-xs font-semibold text-[#0F9D8A] underline-offset-4 hover:underline"
                    >
                      Already booked? Track your booking
                    </a>
                  </div>
                </form>
              )}
            </div>
            <div className="lg:hidden">
              <ContactCard
                phone={phoneNumber}
                whatsapp={whatsapp}
              />
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                <TrustPoint>No booking fee</TrustPoint>
                <TrustPoint>Same-day slots available</TrustPoint>
                <TrustPoint>Your details stay private</TrustPoint>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-[28px] border border-white/80 bg-white/60 p-8 text-center shadow-xl backdrop-blur-xl">
            <CalendarDays className="mx-auto h-10 w-10 text-[#0F9D8A]" />
            <h2 className="mt-4 text-3xl font-bold text-[var(--theme-text)]">
              Online booking is temporarily closed
            </h2>
            <p className="mt-3 text-slate-600">
              Please call the clinic and our coordination team will help arrange
              your visit.
            </p>
            {phoneNumber && (
              <PrimaryButton href={`tel:${phoneNumber.replace(/\D/g, "")}`} className="mt-6">
                {phoneNumber}
              </PrimaryButton>
            )}
          </div>
        )}
      </div>
    </section>
  );
  return bookingSection;
}

function FormGroup({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset
      className={`booking-form-group w-full min-w-0 max-w-full space-y-4 border-b border-slate-200/80 pb-5 ${className}`}
    >
      <legend className="text-sm font-bold text-[var(--theme-text)]">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function TrustPoint({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
      <CheckCircle2 className="h-4 w-4 text-[#0F9D8A]" />
      {children}
    </span>
  );
}

function ContactCard({
  phone,
  whatsapp,
}: {
  phone: string;
  whatsapp: string;
}) {
  return (
    <div className="rounded-2xl border border-white/80 bg-white/50 p-4 shadow-sm backdrop-blur-xl">
      <Brand imageClassName="h-12 w-12" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <a
          href={`tel:${phone.replace(/\D/g, "")}`}
          className="text-sm font-semibold text-slate-700 transition-colors hover:text-[var(--theme-text)]"
        >
          Prefer to talk? Call {phone}
        </a>
        <SecondaryButton
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hello, I would like to book an appointment.")}`}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </SecondaryButton>
      </div>
    </div>
  );
}

function formatSlot(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}

function Success({
  summary,
  whatsapp,
  copied,
  setCopied,
}: {
  summary: Summary;
  whatsapp: string;
  copied: boolean;
  setCopied: (value: boolean) => void;
}) {
  const message = encodeURIComponent(
    `Hello, I would like to check booking ${summary.code}.`,
  );
  const saveBookingMessage = encodeURIComponent(
    `Hi Suvida Medix, I just booked an appointment. Booking ID: ${summary.code}, Name: ${summary.fullName}, Date: ${summary.date}, Time: ${formatSlot(summary.time)}`,
  );
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(summary.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      notify.success("Copied", {
        description: "Booking ID copied to clipboard.",
      });
    } catch (copyError) {
      console.error("[Booking] Could not copy booking ID:", copyError);
      notify.error("Could not copy Booking ID.", {
        description:
          copyError instanceof Error
            ? copyError.message
            : "Please copy it manually.",
      });
    }
  };
  return (
    <div className="booking-success space-y-5 text-center">
      <Brand className="mx-auto" imageClassName="h-12 w-12" />
      <span className="booking-success-check mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A]">
        <Check className="h-7 w-7" />
      </span>
      <div>
        <h2 className="text-2xl font-bold text-[var(--theme-text)] md:text-3xl">
          Thank you, {summary.fullName}!
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Your request has been received.
        </p>
      </div>
      <div className="rounded-2xl border border-white/80 bg-white/55 p-5 text-left shadow-sm backdrop-blur-md">
        <p className="text-xs font-semibold text-slate-500">Booking ID</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="rounded-full border border-white/80 bg-white/75 px-4 py-2 text-lg font-bold tracking-wide text-[var(--theme-text)]">
            {summary.code}
          </span>
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            Copy
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/80 bg-white/55 px-3 py-2.5">
          <p className="text-xs leading-5 text-slate-600">
            Please save your Booking ID: <strong>{summary.code}</strong>.
            You&apos;ll need it to check your status.
          </p>
          <button
            type="button"
            onClick={() => void copyCode()}
            aria-label="Copy Booking ID"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy ID
          </button>
        </div>
        <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-4 text-sm text-slate-600">
          <p>
            <span className="font-semibold text-slate-800">Doctor:</span>{" "}
            {summary.doctor}
          </p>
          <p>
            <span className="font-semibold text-slate-800">Date:</span>{" "}
            {summary.date}
          </p>
          <p>
            <span className="font-semibold text-slate-800">Time:</span>{" "}
            {formatSlot(summary.time)}
          </p>
        </div>
      </div>
      <p className="text-sm leading-6 text-slate-600" role="status">
        {summary.email
          ? summary.emailSent
            ? `A confirmation email has been sent to ${summary.email}. Please check Spam if you don't see it.`
            : `We couldn't send a confirmation email to ${summary.email}. Please save your Booking ID.`
          : "No email provided. Please save your Booking ID."}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <SecondaryButton
          href={`https://wa.me/${whatsapp}?text=${saveBookingMessage}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => notify.info("WhatsApp opened")}
          className="w-full sm:w-auto"
        >
          <MessageCircle className="h-4 w-4" />
          Save my Booking ID on WhatsApp
        </SecondaryButton>
        <SecondaryButton href={`/booking-status?code=${summary.code}`}>
          Check booking status
        </SecondaryButton>
        <SecondaryButton
          target="_blank"
          rel="noreferrer"
          href={`https://wa.me/${whatsapp}?text=${message}`}
          onClick={() => notify.info("WhatsApp opened")}
        >
          <MessageCircle className="h-4 w-4" />
          Chat on WhatsApp
        </SecondaryButton>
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
  icon: Icon,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  labels?: Record<string, string>;
  icon: LucideIcon;
  error?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <span className="relative mt-2 block">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          className="h-12 w-full appearance-none rounded-[14px] border border-white/80 bg-white/70 pl-10 pr-4 text-sm text-slate-800 outline-none transition-all duration-200 focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10"
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {labels?.[option] || option}
            </option>
          ))}
        </select>
      </span>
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
  onInput,
  icon: Icon,
  prefix,
  helper,
  error,
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  min?: string;
  value?: string;
  onChange?: (value: string) => void;
  onInput?: () => void;
  icon: LucideIcon;
  prefix?: string;
  helper?: string;
  error?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <span className="relative mt-2 flex h-12 items-center">
        <Icon className="pointer-events-none absolute left-3 z-10 h-4 w-4 text-slate-400" />
        {prefix && (
          <span className="absolute left-9 z-10 border-r border-slate-200 pr-2 text-xs font-semibold text-slate-600">
            {prefix}
          </span>
        )}
        <input
          name={name}
          required={required}
          type={type}
          min={min}
          value={value}
          onChange={(event) => {
            onChange?.(event.target.value);
            onInput?.();
          }}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className={`h-12 w-full rounded-[14px] border border-white/80 bg-white/70 ${
            prefix ? "pl-[76px]" : "pl-10"
          } pr-4 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-[#0F9D8A]/40 focus:bg-white focus:ring-4 focus:ring-[#0F9D8A]/10`}
        />
      </span>
        {helper && <span className="mt-1.5 block text-xs leading-5 text-slate-500">{helper}</span>}
    </label>
  );
}
