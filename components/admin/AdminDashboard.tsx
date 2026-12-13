"use client";

import {
  FormEvent,
  type Dispatch,
  type MouseEvent as ReactMouseEvent,
  type SetStateAction,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Check,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  EyeOff,
  FileText,
  LogOut,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  Settings,
  Sparkles,
  Stethoscope,
  Trash2,
  Upload,
  UsersRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  defaultAboutContent,
  defaultGroupHomeContent,
  type AboutContent,
  type AboutWhyItem,
  type GroupHomeContent,
} from "@/lib/content";
import { notifyDoctorsUpdated } from "@/components/PublicDataRefresh";
import { specialtyIconOptions } from "@/lib/specialty-icons";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { FeatureCardsAdmin } from "@/components/admin/FeatureCardsAdmin";
import { GroupHomeAdmin } from "@/components/admin/GroupHomeAdmin";
import { Brand } from "@/components/Brand";
import { optimizedLocalImage } from "@/lib/image-assets";
import { getImageSizeWarning } from "@/lib/image-upload";
import { notify, type NotifyOptions } from "@/lib/notify";
import { formatDoctorName } from "@/lib/doctors";

type Tab =
  | "appointments"
  | "doctors"
  | "hero"
  | "group"
  | "features"
  | "specialties"
  | "locations"
  | "settings";
type Appointment = {
  id: string;
  booking_code: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  specialty: string;
  doctor_id: string | null;
  preferred_date: string;
  preferred_time: string | null;
  confirmed_date: string | null;
  confirmed_time: string | null;
  notes: string | null;
  admin_notes: string | null;
  cancel_reason: string | null;
  status: string;
  created_at: string;
};
type Doctor = {
  id: string;
  name: string;
  title: string | null;
  department: string | null;
  description: string | null;
  photo_url: string | null;
  display_order: number;
  is_active: boolean;
  available_days: string;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  max_patients_per_slot: number;
  slug: string | null;
  gender: string | null;
  qualifications: string | null;
  experience_years: number | null;
  nmc_number: string | null;
  languages: string | null;
  about: string | null;
  education: { degree: string; institute: string; year: string }[];
  expertise: string[];
  consultation_fee: number | null;
  opd_note: string | null;
  is_featured: boolean;
  is_available: boolean;
};
type Specialty = {
  id: string;
  name: string;
  subtitle: string | null;
  icon: string | null;
  display_order: number;
  image_url: string | null;
};
type Location = {
  id: string;
  name: string;
  address: string | null;
  hours: string | null;
  phone: string | null;
  email: string | null;
  display_order?: number;
};
type ClinicSettings = {
  id?: number;
  clinic_name: string;
  phone: string;
  emergency_phone: string;
  emergency_24x7: boolean;
  appointment_phone: string;
  landline: string;
  whatsapp_number: string;
  email: string;
  address: string;
  city: string;
  google_maps_link: string;
  google_maps_embed_url: string;
  opening_hours: string;
  opd_hours: string;
  saturday_hours: string;
  ambulance_phone: string;
  pharmacy_24x7: boolean;
  lab_hours: string;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
  youtube_url: string;
  booking_open: boolean;
};
type SiteSettings = {
  id?: string;
  hero_label: string;
  hero_headline: string;
  hero_subtext: string;
  hero_image_url: string;
  hero_mobile_image_url: string;
  updated_at: string;
  features_heading: string;
  features_subtext: string;
  stat_1_value: string;
  stat_1_label: string;
  stat_2_value: string;
  stat_2_label: string;
  stat_3_value: string;
  stat_3_label: string;
  stat_4_value: string;
  stat_4_label: string;
};
type AppointmentView =
  | "needs_action"
  | "today"
  | "upcoming"
  | "completed"
  | "cancelled"
  | "all";

const emptyDoctor = (): Partial<Doctor> => ({
  name: "",
  title: "",
  department: "",
  description: "",
  photo_url: "",
  display_order: 0,
  is_active: true,
  available_days: "Sun-Fri",
  start_time: "09:00",
  end_time: "17:00",
  slot_minutes: 15,
  max_patients_per_slot: 1,
  slug: "",
  gender: "",
  qualifications: "",
  experience_years: 0,
  nmc_number: "",
  languages: "Nepali, English",
  about: "",
  education: [],
  expertise: [],
  consultation_fee: 0,
  opd_note: "",
  is_featured: false,
  is_available: true,
});
const emptySpecialty = (): Partial<Specialty> => ({
  name: "",
  subtitle: "",
  icon: "",
  display_order: 0,
  image_url: "",
});
const emptyLocation = (): Partial<Location> => ({
  name: "",
  address: "",
  hours: "",
  phone: "",
  email: "",
});
const emptyClinic: ClinicSettings = {
  clinic_name: "Suvida Medix",
  phone: "+977 974-3622500",
  emergency_phone: "",
  emergency_24x7: false,
  appointment_phone: "+977 974-3622500",
  landline: "",
  whatsapp_number: "+977 974-3622500",
  email: "suvidamedix@gmail.com",
  address: "",
  city: "",
  google_maps_link: "",
  google_maps_embed_url: "",
  opening_hours: "",
  opd_hours: "",
  saturday_hours: "",
  ambulance_phone: "",
  pharmacy_24x7: false,
  lab_hours: "",
  facebook_url: "",
  instagram_url: "",
  tiktok_url: "",
  youtube_url: "",
  booking_open: true,
};
const emptySettings: SiteSettings = {
  hero_label: "",
  hero_headline: "",
  hero_subtext: "",
  hero_image_url: "",
  hero_mobile_image_url: "",
  updated_at: "",
  features_heading: "",
  features_subtext: "",
  stat_1_value: "",
  stat_1_label: "",
  stat_2_value: "",
  stat_2_label: "",
  stat_3_value: "",
  stat_3_label: "",
  stat_4_value: "",
  stat_4_label: "",
};
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100";

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function dateLabel(value: string | null) {
  return value
    ? new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Not set";
}
function timeLabel(value: string | null) {
  return formatDoctorTime(value);
}
function formatDoctorTime(value: string | null | undefined) {
  if (!value) return "Not set";
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return value;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}
function dayIsAvailable(days: string | null | undefined, date: string) {
  if (!days) return true;
  const order = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const day = order[new Date(`${date}T12:00:00`).getDay()];
  return days.split(",").some((part) => {
    const range = part
      .trim()
      .toLowerCase()
      .split(/\s*[-–]\s*/)
      .map((item) => item.slice(0, 3));
    if (range.length === 1) return range[0] === day;
    const start = order.indexOf(range[0]);
    const end = order.indexOf(range[1]);
    if (start < 0 || end < 0) return true;
    return start <= end
      ? order.slice(start, end + 1).includes(day)
      : [...order.slice(start), ...order.slice(0, end + 1)].includes(day);
  });
}
function slotsForDoctor(
  doctor: Doctor | undefined,
  date: string,
  appointments: Appointment[],
  closedDates: { closed_date: string }[],
  currentId?: string,
) {
  if (
    !doctor ||
    !date ||
    date < localDate() ||
    closedDates.some((item) => item.closed_date === date) ||
    !dayIsAvailable(doctor.available_days || "Sun-Fri", date)
  )
    return [];
  const start = doctor.start_time || "09:00";
  const end = doctor.end_time || "17:00";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const booked = new Map<string, number>();
  appointments
    .filter(
      (item) =>
        item.id !== currentId &&
        item.doctor_id === doctor.id &&
        ["new", "confirmed"].includes(item.status) &&
        (item.confirmed_date || item.preferred_date) === date,
    )
    .forEach((item) => {
      const time = (item.confirmed_time || item.preferred_time || "").slice(
        0,
        5,
      );
      booked.set(time, (booked.get(time) || 0) + 1);
    });
  const result: string[] = [];
  for (
    let minute = sh * 60 + sm;
    minute < eh * 60 + em;
    minute += doctor.slot_minutes || 15
  ) {
    const value = `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
    if ((booked.get(value) || 0) < (doctor.max_patients_per_slot || 1))
      result.push(value);
  }
  return result;
}

function notifyAppointment(
  event: "confirmed" | "rescheduled" | "cancelled",
  booking: Appointment,
  clinic: ClinicSettings,
  doctorName?: string,
): Promise<{ status: "sent" | "failed" | "no_email"; reason?: string }> {
  if (!booking.email) return Promise.resolve({ status: "no_email" });
  return (async () => {
    try {
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event,
          booking: { ...booking, doctor_name: doctorName || null },
          clinic,
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        patientEmailSent?: boolean;
        error?: string;
      };
      if (!response.ok || !result.ok || !result.patientEmailSent) {
        const reason = result.error || response.statusText;
        console.error(
          "[Email] Patient notification could not be sent:",
          reason,
        );
        return { status: "failed" as const, reason };
      }
      return { status: "sent" as const };
    } catch (notificationError) {
      console.error(
        "[Email] Appointment notification request failed:",
        notificationError,
      );
      return {
        status: "failed" as const,
        reason:
          notificationError instanceof Error
            ? notificationError.message
            : String(notificationError),
      };
    }
  })();
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("appointments");
  const tabRef = useRef(tab);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [closedDates, setClosedDates] = useState<
    { closed_date: string; reason: string | null }[]
  >([]);
  const [clinic, setClinic] = useState<ClinicSettings>(emptyClinic);
  const [settings, setSettings] = useState<SiteSettings>(emptySettings);
  const [about, setAbout] = useState<AboutContent>(defaultAboutContent);
  const [groupHome, setGroupHome] = useState<GroupHomeContent>(
    defaultGroupHomeContent,
  );
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [uploadWarning, setUploadWarning] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const unsavedChangesRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [editingDoctor, setEditingDoctor] = useState<Partial<Doctor> | null>(
    null,
  );
  const [editingSpecialty, setEditingSpecialty] =
    useState<Partial<Specialty> | null>(null);
  const [editingLocation, setEditingLocation] =
    useState<Partial<Location> | null>(null);
  const [appointmentSearch, setAppointmentSearch] = useState("");
  const [appointmentView, setAppointmentView] =
    useState<AppointmentView>("needs_action");
  const [calendarMode, setCalendarMode] = useState<"day" | "week">("day");
  const [calendarDate, setCalendarDate] = useState(localDate());
  const flash = (
    type: "success" | "error",
    text: string,
    options?: NotifyOptions,
  ) => {
    if (type === "success") {
      unsavedChangesRef.current = false;
      setUnsavedChanges(false);
      notify.success(text, options);
    } else {
      notify.error(text, {
        ...options,
        description:
          options?.description ||
          "Please check your internet connection and try again.",
      });
    }
  };
  useEffect(() => {
    if (!unsavedChanges) return;
    const warnBeforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeave);
    return () => window.removeEventListener("beforeunload", warnBeforeLeave);
  }, [unsavedChanges]);
  const loadData = async (quiet = false) => {
    if (!quiet) setLoading(true);
    const client = createSupabaseBrowserClient();
    const [{ data: userData }, a, d, s, l, hero, c, closed, group] = await Promise.all(
      [
        client.auth.getUser(),
        client
          .from("appointments")
          .select("*")
          .order("created_at", { ascending: false }),
        client.from("doctors").select("*").order("display_order"),
        client.from("specialties").select("*").order("display_order"),
        client.from("locations").select("*"),
        client.from("site_settings").select("*").limit(1).maybeSingle(),
        client.from("clinic_settings").select("*").eq("id", 1).maybeSingle(),
        client.from("closed_dates").select("*").order("closed_date"),
        client.from("group_home_content").select("*").eq("id", 1).maybeSingle(),
      ],
    );
    const dataError = [a.error, d.error, s.error, l.error, hero.error, c.error, closed.error, group.error]
      .find((error) => error !== null);
    if (dataError)
      flash("error", "Some admin data could not be loaded.", {
        description: dataError.message,
      });
    setUserEmail(userData.user?.email || "");
    setAppointments((a.data || []) as Appointment[]);
    setDoctors((d.data || []) as Doctor[]);
    setSpecialties((s.data || []) as Specialty[]);
    setLocations(
      ((l.data || []) as Location[]).sort(
        (x, y) => (x.display_order || 0) - (y.display_order || 0),
      ),
    );
    setClosedDates(
      (closed.data || []) as { closed_date: string; reason: string | null }[],
    );
    if (c.data) {
      setClinic({ ...emptyClinic, ...c.data });
      setAbout({
        heading: c.data.about_heading || defaultAboutContent.heading,
        paragraph: c.data.about_paragraph || defaultAboutContent.paragraph,
        mission: c.data.about_mission || defaultAboutContent.mission,
        vision: c.data.about_vision || defaultAboutContent.vision,
        why_items: defaultAboutContent.why_items.map((fallback, index) => {
          const item = Array.isArray(c.data.about_why_items)
            ? (c.data.about_why_items[index] as Partial<AboutWhyItem> | undefined)
            : undefined;
          return {
            title: item?.title || fallback.title,
            description: item?.description || fallback.description,
          };
        }),
        photo_url: c.data.about_photo_url || defaultAboutContent.photo_url,
      });
    }
    if (hero.data) {
      const h = hero.data as Record<string, string>;
      setSettings({
        ...emptySettings,
        ...h,
        hero_label: h.hero_label || "",
        stat_1_value: h.stat_1_value || h.stat1_value || "",
        stat_1_label: h.stat_1_label || h.stat1_label || "",
        stat_2_value: h.stat_2_value || h.stat2_value || "",
        stat_2_label: h.stat_2_label || h.stat2_label || "",
        stat_3_value: h.stat_3_value || h.stat3_value || "",
        stat_3_label: h.stat_3_label || h.stat3_label || "",
        stat_4_value: h.stat_4_value || h.stat4_value || "",
        stat_4_label: h.stat_4_label || h.stat4_label || "",
        features_heading: h.features_heading || "",
        features_subtext: h.features_subtext || "",
        hero_mobile_image_url: h.hero_mobile_image_url || "",
        updated_at: h.updated_at || "",
      });
    }
    if (group.data) {
      setGroupHome({
        ...defaultGroupHomeContent,
        ...group.data,
      } as GroupHomeContent);
    }
    setLoading(false);
  };
  useEffect(() => {
    void loadData();
    const timer = window.setInterval(() => void loadData(true), 30000);
    const client = createSupabaseBrowserClient();
    const channel = client
      .channel("admin-appointments")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "appointments" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            notify.info("New appointment request", {
              action: {
                label: "View",
                onClick: () => navigateToTab("appointments"),
              },
            });
          }
          void loadData(true);
        },
      )
      .subscribe();
    return () => {
      window.clearInterval(timer);
      void client.removeChannel(channel);
    };
  }, []);

  const saveAppointment = async (
    id: string,
    payload: Partial<Appointment>,
    success: string,
  ) => {
    const { error } = await createSupabaseBrowserClient()
      .from("appointments")
      .update(payload)
      .eq("id", id);
    if (error) {
      flash("error", "Could not save this appointment.", {
        description: error.message,
      });
      return false;
    }
    setAppointments((items) =>
      items.map((item) => (item.id === id ? { ...item, ...payload } : item)),
    );
    setSelectedAppointment((item) =>
      item?.id === id ? { ...item, ...payload } : item,
    );
    const previous = appointments.find((item) => item.id === id);
    const updated = previous ? { ...previous, ...payload } : null;
    if (
      updated &&
      payload.status &&
      ["confirmed", "cancelled"].includes(payload.status)
    ) {
      const event =
        payload.status === "cancelled"
          ? "cancelled"
          : previous?.status === "confirmed"
            ? "rescheduled"
            : "confirmed";
      const emailResult = await notifyAppointment(
        event,
        updated,
        clinic,
        doctors.find((doctor) => doctor.id === updated.doctor_id)?.name,
      );
      if (emailResult.status === "sent") notify.success("Email sent");
      if (emailResult.status === "failed")
        notify.error("Email could not be sent", {
          description:
            emailResult.reason ||
            "The appointment was saved. You can try sending the email again.",
        });
    }
    flash("success", success);
    return true;
  };
  const updateStatus = async (appointment: Appointment, status: string) => {
    if (
      status === "cancelled" &&
      !window.confirm(
        "Cancel this appointment? You will need to provide a reason.",
      )
    )
      return;
    if (status === "cancelled") {
      const reason = window.prompt("Cancellation reason:");
      if (!reason?.trim())
        return flash("error", "A cancellation reason is required.");
      await saveAppointment(
        appointment.id,
        { status, cancel_reason: reason.trim() },
        "Appointment cancelled.",
      );
    } else
      await saveAppointment(
        appointment.id,
        { status, cancel_reason: null },
        `Appointment marked ${status.replace("_", " ")}.`,
      );
  };
  const saveDoctor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !editingDoctor?.name ||
      !editingDoctor.title ||
      !editingDoctor.department
    ) {
      const error = "Name, title, and department are required.";
      console.error("[Admin] Doctor save validation failed:", error);
      return flash("error", "Name, title, and department are required.");
    }
    const slug = (editingDoctor.slug || editingDoctor.name || "")
      .toLowerCase()
      .replace(/^dr\.?\s+/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const payload = {
      name: editingDoctor.name,
      title: editingDoctor.title,
      department: editingDoctor.department,
      description: editingDoctor.description || null,
      photo_url: editingDoctor.photo_url || null,
      display_order: Number(editingDoctor.display_order || doctors.length),
      is_active: editingDoctor.is_active ?? true,
      available_days: editingDoctor.available_days || "Sun-Fri",
      start_time: editingDoctor.start_time || "09:00",
      end_time: editingDoctor.end_time || "17:00",
      slot_minutes: Number(editingDoctor.slot_minutes || 15),
      max_patients_per_slot: Number(editingDoctor.max_patients_per_slot || 1),
      slug: slug || null,
      gender: editingDoctor.gender || null,
      qualifications: editingDoctor.qualifications || null,
      experience_years: Number(editingDoctor.experience_years || 0) || null,
      nmc_number: editingDoctor.nmc_number || null,
      languages: editingDoctor.languages || null,
      about: editingDoctor.about || null,
      education: editingDoctor.education || [],
      expertise: editingDoctor.expertise || [],
      consultation_fee: Number(editingDoctor.consultation_fee || 0) || null,
      opd_note: editingDoctor.opd_note || null,
      is_featured: editingDoctor.is_featured ?? false,
      is_available: editingDoctor.is_available ?? true,
    };
    setSavingDoctor(true);
    try {
      const client = createSupabaseBrowserClient();
      const result = editingDoctor.id
        ? await client
            .from("doctors")
            .update(payload)
            .eq("id", editingDoctor.id)
            .select("id")
            .maybeSingle()
        : await client.from("doctors").insert(payload).select("id").single();
      if (result.error) throw new Error(result.error.message);
      if (!result.data)
        throw new Error(
          "No doctor row was updated. Check that the signed-in account has doctor edit permission.",
        );
      setEditingDoctor(null);
      await loadData(true);
      try {
        notifyDoctorsUpdated();
        flash("success", "Doctor saved");
      } catch (error) {
        console.error("[Admin] Public doctor data refresh signal failed:", error);
        flash(
          "error",
          `Doctor saved, but public page refresh failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    } catch (error) {
      console.error("[Admin] Doctor save failed:", error);
      flash(
        "error",
        `Could not save doctor: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setSavingDoctor(false);
    }
  };
  const uploadDoctorImage = async (file: File) => {
    if (!file.type.startsWith("image/"))
      throw new Error("Choose a valid image file.");
    if (file.size > 4 * 1024 * 1024)
      throw new Error("Choose an image smaller than 4MB.");
    const extension = file.name.split(".").pop() || "jpg";
    const path = `doctors/${crypto.randomUUID()}.${extension}`;
    const client = createSupabaseBrowserClient();
    const result = await client.storage
      .from("images")
      .upload(path, file, { upsert: false, contentType: file.type });
    if (result.error) throw new Error(result.error.message);
    const publicUrl = client.storage.from("images").getPublicUrl(path).data
      .publicUrl;
    if (!publicUrl) throw new Error("Supabase did not return a public photo URL.");
    return publicUrl;
  };
  const uploadImage = async (file: File, folder: string) => {
    if (!file.type.startsWith("image/"))
      throw new Error("Choose a valid image file.");
    if (file.size > 4 * 1024 * 1024)
      throw new Error("Choose an image smaller than 4MB.");
    const extension = file.name.split(".").pop() || "jpg";
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const client = createSupabaseBrowserClient();
    const result = await client.storage
      .from("images")
      .upload(path, file, { upsert: false, contentType: file.type });
    if (result.error) {
      flash("error", "Image upload failed.", {
        description: result.error.message,
      });
      return null;
    }
    return client.storage.from("images").getPublicUrl(path).data.publicUrl;
  };
  const toggleDoctor = async (doctor: Doctor) => {
    const result = await createSupabaseBrowserClient()
      .from("doctors")
      .update({ is_active: !doctor.is_active })
      .eq("id", doctor.id);
    if (result.error)
      flash("error", "Could not update doctor visibility.", {
        description: result.error.message,
      });
    else {
      flash("success", `Doctor ${doctor.is_active ? "hidden" : "shown"}.`);
      void loadData(true);
    }
  };
  const saveSpecialty = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingSpecialty?.name)
      return flash("error", "Specialty name is required.");
    const payload = {
      name: editingSpecialty.name,
      subtitle: editingSpecialty.subtitle || null,
      icon: editingSpecialty.icon || null,
      display_order: Number(
        editingSpecialty.display_order || specialties.length,
      ),
      image_url: editingSpecialty.image_url || null,
    };
    const client = createSupabaseBrowserClient();
    const result = editingSpecialty.id
      ? await client
          .from("specialties")
          .update(payload)
          .eq("id", editingSpecialty.id)
      : await client.from("specialties").insert(payload);
    if (result.error)
      flash("error", "Could not save specialty.", {
        description: result.error.message,
      });
    else {
      setEditingSpecialty(null);
      flash("success", "Specialty saved.");
      void loadData(true);
    }
  };
  const saveLocation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingLocation?.name)
      return flash("error", "Location name is required.");
    const payload = {
      name: editingLocation.name,
      address: editingLocation.address || null,
      hours: editingLocation.hours || null,
      phone: editingLocation.phone || null,
      email: editingLocation.email || null,
    };
    const client = createSupabaseBrowserClient();
    const result = editingLocation.id
      ? await client
          .from("locations")
          .update(payload)
          .eq("id", editingLocation.id)
      : await client.from("locations").insert(payload);
    if (result.error)
      flash("error", "Could not save location.", {
        description: result.error.message,
      });
    else {
      setEditingLocation(null);
      flash("success", "Location saved.");
      void loadData(true);
    }
  };
  const saveClinic = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      clinic_name: clinic.clinic_name,
      phone: clinic.phone,
      whatsapp_number: clinic.whatsapp_number,
      email: clinic.email,
      address: clinic.address,
      opening_hours: clinic.opening_hours,
      facebook_url: clinic.facebook_url,
      instagram_url: clinic.instagram_url,
      tiktok_url: clinic.tiktok_url,
      booking_open: clinic.booking_open,
    };
    const result = await createSupabaseBrowserClient()
      .from("clinic_settings")
      .upsert({ id: 1, ...payload });
    if (result.error)
      flash("error", "Could not save clinic settings.", {
        description: result.error.message,
      });
    else flash("success", "Clinic settings saved.");
  };
  const saveAbout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await createSupabaseBrowserClient()
      .from("clinic_settings")
      .upsert({
        id: 1,
        about_heading: about.heading,
        about_paragraph: about.paragraph,
        about_mission: about.mission,
        about_vision: about.vision,
        about_why_items: about.why_items,
        about_photo_url: about.photo_url,
      });
    if (result.error)
      flash("error", "Could not save About Us content.", {
        description: result.error.message,
      });
    else flash("success", "About Us content saved.");
  };
  const addClosedDate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const date = String(form.get("closed_date") || "");
    const reason = String(form.get("reason") || "").trim();
    if (!date) return flash("error", "Choose a closed date.");
    const result = await createSupabaseBrowserClient()
      .from("closed_dates")
      .insert({ closed_date: date, reason: reason || null });
    if (result.error)
      flash("error", "Could not add closed date.", {
        description: result.error.message,
      });
    else {
      flash("success", "Closed date added.");
      event.currentTarget.reset();
      void loadData(true);
    }
  };
  const deleteClosedDate = async (date: string) => {
    if (!window.confirm(`Remove closed date ${date}?`)) return;
    const record = closedDates.find((item) => item.closed_date === date);
    const result = await createSupabaseBrowserClient()
      .from("closed_dates")
      .delete()
      .eq("closed_date", date);
    if (result.error)
      flash("error", "Could not remove closed date.", {
        description: result.error.message,
      });
    else {
      void loadData(true);
      flash(
        "success",
        "Closed date removed.",
        record
          ? {
              duration: 5000,
              action: {
                label: "Undo",
                onClick: () => {
                  void createSupabaseBrowserClient()
                    .from("closed_dates")
                    .insert(record)
                    .then(({ error }) => {
                      if (error)
                        notify.error("Could not restore closed date.", {
                          description: error.message,
                        });
                      else {
                        notify.success("Closed date restored.");
                        void loadData(true);
                      }
                    });
                },
              },
            }
          : undefined,
      );
    }
  };
  const remove = async (
    table: "doctors" | "specialties",
    id: string,
    name: string,
  ) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    const record = (table === "doctors" ? doctors : specialties).find(
      (item) => item.id === id,
    );
    const result = await createSupabaseBrowserClient()
      .from(table)
      .delete()
      .eq("id", id);
    if (result.error)
      flash("error", `Could not delete ${name}.`, {
        description: result.error.message,
      });
    else {
      void loadData(true);
      flash(
        "success",
        `${name} deleted.`,
        record
          ? {
              duration: 5000,
              action: {
                label: "Undo",
                onClick: () => {
                      const client = createSupabaseBrowserClient();
                      const restore =
                        table === "doctors"
                          ? client.from("doctors").insert(record as Doctor)
                          : client
                              .from("specialties")
                              .insert(record as Specialty);
                      void restore.then(({ error }) => {
                        if (error) {
                          notify.error(`Could not restore ${name}.`, {
                            description: error.message,
                          });
                          return;
                        }
                        notify.success(`${name} restored.`);
                        void loadData(true);
                      });
                    },
              },
            }
          : undefined,
      );
    }
  };
  const move = async (
    table: "doctors" | "specialties",
    items: { id: string; display_order: number }[],
    index: number,
    direction: -1 | 1,
  ) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const current = items[index];
    const other = items[target];
    const client = createSupabaseBrowserClient();
    const results = await Promise.all([
      client
        .from(table)
        .update({ display_order: other.display_order })
        .eq("id", current.id),
      client
        .from(table)
        .update({ display_order: current.display_order })
        .eq("id", other.id),
    ]);
    if (results.some((item) => item.error))
      flash("error", "Could not reorder items.", {
        description: results.find((item) => item.error)?.error?.message,
      });
    else {
      flash("success", "Order updated.");
      void loadData(true);
    }
  };
  const saveHero = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const updatedAt = new Date().toISOString();
    const payload = {
      hero_label: settings.hero_label,
      hero_headline: settings.hero_headline,
      hero_subtext: settings.hero_subtext,
      hero_image_url: settings.hero_image_url || null,
      hero_mobile_image_url: settings.hero_mobile_image_url || null,
      updated_at: updatedAt,
      stat_1_value: settings.stat_1_value,
      stat_1_label: settings.stat_1_label,
      stat_2_value: settings.stat_2_value,
      stat_2_label: settings.stat_2_label,
      stat_3_value: settings.stat_3_value,
      stat_3_label: settings.stat_3_label,
      stat_4_value: settings.stat_4_value,
      stat_4_label: settings.stat_4_label,
    };
    const client = createSupabaseBrowserClient();
    const result = settings.id
      ? await client
          .from("site_settings")
          .update(payload)
          .eq("id", settings.id)
          .select("updated_at")
          .maybeSingle()
      : await client
          .from("site_settings")
          .insert(payload)
          .select("updated_at")
          .single();
    if (result.error) {
      flash("error", "Could not save hero settings.", {
        description: result.error.message,
      });
      return;
    }
    if (!result.data) {
      flash("error", "Could not save hero settings.", {
        description: "No homepage settings row was updated. Refresh and try again.",
      });
      return;
    }
    setSettings({
      ...settings,
      updated_at: result.data.updated_at || updatedAt,
    });
    flash("success", "Hero and stats saved.");
  };
  const saveGroupHome = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      id: 1,
      hero_headline: groupHome.hero_headline,
      hero_tagline: groupHome.hero_tagline,
      hero_subtext: groupHome.hero_subtext,
      hero_image_url: groupHome.hero_image_url,
      divisions: groupHome.divisions,
      contact_heading: groupHome.contact_heading,
      contact_phone: groupHome.contact_phone || null,
      contact_whatsapp: groupHome.contact_whatsapp || null,
      contact_email: groupHome.contact_email || null,
      updated_at: new Date().toISOString(),
    };
    const result = await createSupabaseBrowserClient()
      .from("group_home_content")
      .upsert(payload, { onConflict: "id" })
      .select("updated_at")
      .single();
    if (result.error) {
      flash("error", "Could not save group home content.", {
        description: result.error.message,
      });
      return;
    }
    setGroupHome({ ...groupHome, updated_at: result.data.updated_at });
    flash("success", "Group home content saved.");
  };
  const saveFeatureContent = async () => {
    const payload = {
      features_heading: settings.features_heading,
      features_subtext: settings.features_subtext,
    };
    const result = settings.id
      ? await createSupabaseBrowserClient()
          .from("site_settings")
          .update(payload)
          .eq("id", settings.id)
      : await createSupabaseBrowserClient()
          .from("site_settings")
          .insert(payload);
    if (result.error)
      flash("error", "Could not save feature section content.", {
        description: result.error.message,
      });
    else flash("success", "Feature section content saved.");
  };
  const filteredAppointments = useMemo(() => {
    const today = localDate();
    const query = appointmentSearch.toLowerCase();
    return appointments.filter((item) => {
      const date = item.confirmed_date || item.preferred_date;
      const view =
        appointmentView === "needs_action"
          ? item.status === "new"
          : appointmentView === "today"
            ? date === today
            : appointmentView === "upcoming"
              ? item.status === "confirmed" && date > today
              : appointmentView === "completed"
                ? item.status === "completed"
                : appointmentView === "cancelled"
                  ? item.status === "cancelled"
                  : true;
      return (
        view &&
        `${item.full_name} ${item.phone} ${item.booking_code || ""} ${item.specialty}`
          .toLowerCase()
          .includes(query)
      );
    });
  }, [appointments, appointmentSearch, appointmentView]);
  const newCount = appointments.filter((item) => item.status === "new").length;
  const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: "appointments", label: "Appointments", icon: CalendarDays },
    { id: "doctors", label: "Doctors", icon: UsersRound },
    { id: "hero", label: "Hero & Stats", icon: Sparkles },
    { id: "group", label: "Group Home", icon: Building2 },
    { id: "features", label: "Feature Cards", icon: FileText },
    { id: "specialties", label: "Specialties", icon: Stethoscope },
    { id: "locations", label: "Locations", icon: MapPin },
    { id: "settings", label: "Settings", icon: Settings },
  ];
  const navigateToTab = (nextTab: Tab) => {
    if (
      unsavedChangesRef.current &&
      nextTab !== tabRef.current &&
      !window.confirm("You have unsaved changes. Leave without saving?")
    )
      return;
    unsavedChangesRef.current = false;
    tabRef.current = nextTab;
    setUnsavedChanges(false);
    setTab(nextTab);
  };
  const logout = async () => {
    if (
      unsavedChangesRef.current &&
      !window.confirm("You have unsaved changes. Log out without saving?")
    )
      return;
    unsavedChangesRef.current = false;
    setUnsavedChanges(false);
    const { error } = await createSupabaseBrowserClient().auth.signOut();
    if (error) {
      notify.error("Could not log out.", { description: error.message });
      return;
    }
    notify.success("Logged out");
    window.setTimeout(() => {
      window.location.href = "/admin/login";
    }, 500);
  };
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white p-5 lg:flex">
        <div className="px-3 py-4">
          <Brand imageClassName="h-12 w-12" />
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">
            Admin Console
          </span>
        </div>
        <nav className="mt-7 space-y-1">
          {tabs.map((item) => (
            <TabButton
              key={item.id}
              item={item}
              active={tab === item.id}
              onClick={() => navigateToTab(item.id)}
              badge={item.id === "appointments" ? newCount : 0}
            />
          ))}
        </nav>
        <div className="mt-auto border-t border-slate-100 pt-4">
          <p className="truncate px-3 text-xs text-slate-400">{userEmail}</p>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur lg:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-600">
              Suvida Medix
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-950">
              {tabs.find((item) => item.id === tab)?.label}
            </h1>
          </div>
          <button
            onClick={logout}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            Log out
          </button>
        </header>
        <main
          className="mx-auto max-w-7xl p-5 pb-28 lg:p-10 lg:pb-10"
          onChangeCapture={() => {
            unsavedChangesRef.current = true;
            setUnsavedChanges(true);
          }}
        >
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading admin data...
            </div>
          ) : (
            <>
              {tab === "appointments" && (
                <Appointments
                  appointments={filteredAppointments}
                  all={appointments}
                  doctors={doctors}
                  closedDates={closedDates}
                  selected={selectedAppointment}
                  setSelected={setSelectedAppointment}
                  view={appointmentView}
                  setView={setAppointmentView}
                  search={appointmentSearch}
                  setSearch={setAppointmentSearch}
                  newCount={newCount}
                  update={updateStatus}
                  save={saveAppointment}
                  calendarMode={calendarMode}
                  setCalendarMode={setCalendarMode}
                  calendarDate={calendarDate}
                  setCalendarDate={setCalendarDate}
                  clinic={clinic}
                />
              )}
              {tab === "doctors" && (
                <Doctors
                  doctors={doctors}
                  specialties={specialties}
                  editing={editingDoctor}
                  setEditing={setEditingDoctor}
                  save={saveDoctor}
                  toggle={toggleDoctor}
                  remove={remove}
                  move={move}
                  upload={uploadDoctorImage}
                  uploadWarning={uploadWarning}
                  setUploadWarning={setUploadWarning}
                  saving={savingDoctor}
                />
              )}
              {tab === "hero" && (
                <HeroSettings
                  settings={settings}
                  setSettings={setSettings}
                  save={saveHero}
                  upload={uploadImage}
                  uploadWarning={uploadWarning}
                  setUploadWarning={setUploadWarning}
                />
              )}
              {tab === "group" && (
                <GroupHomeAdmin
                  content={groupHome}
                  setContent={setGroupHome}
                  save={saveGroupHome}
                  upload={uploadImage}
                />
              )}
              {tab === "features" && (
                <FeatureCardsAdmin
                  upload={uploadImage}
                  uploadWarning={uploadWarning}
                  setUploadWarning={setUploadWarning}
                  heading={settings.features_heading}
                  subtext={settings.features_subtext}
                  setHeading={(value) =>
                    setSettings({ ...settings, features_heading: value })
                  }
                  setSubtext={(value) =>
                    setSettings({ ...settings, features_subtext: value })
                  }
                  saveContent={saveFeatureContent}
                />
              )}
              {tab === "specialties" && (
                <Specialties
                  items={specialties}
                  editing={editingSpecialty}
                  setEditing={setEditingSpecialty}
                  save={saveSpecialty}
                  remove={remove}
                  move={move}
                  upload={uploadImage}
                  uploadWarning={uploadWarning}
                  setUploadWarning={setUploadWarning}
                />
              )}
              {tab === "locations" && (
                <Locations
                  items={locations}
                  editing={editingLocation}
                  setEditing={setEditingLocation}
                  save={saveLocation}
                />
              )}
              {tab === "settings" && (
                <SettingsSection
                  clinic={clinic}
                  setClinic={setClinic}
                  save={saveClinic}
                  about={about}
                  setAbout={setAbout}
                  saveAbout={saveAbout}
                  upload={uploadImage}
                  uploadWarning={uploadWarning}
                  setUploadWarning={setUploadWarning}
                  closedDates={closedDates}
                  add={addClosedDate}
                  remove={deleteClosedDate}
                />
              )}
            </>
          )}
        </main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-7 border-t border-slate-200 bg-white/95 px-1 py-2 backdrop-blur lg:hidden">
        {tabs.map((item) => (
          <TabButton
            key={item.id}
            item={item}
            active={tab === item.id}
            onClick={() => navigateToTab(item.id)}
            badge={item.id === "appointments" ? newCount : 0}
            mobile
          />
        ))}
      </nav>
    </div>
  );
}

function TabButton({
  item,
  active,
  onClick,
  badge = 0,
  mobile = false,
}: {
  item: { label: string; icon: LucideIcon };
  active: boolean;
  onClick: () => void;
  badge?: number;
  mobile?: boolean;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center ${mobile ? "flex-col gap-1 px-1 py-1 text-[10px]" : "gap-3 rounded-xl px-3 py-3 text-sm"} font-semibold transition ${active ? "bg-teal-50 text-teal-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
    >
      <Icon className={mobile ? "h-4 w-4" : "h-5 w-5"} />
      {item.label}
      {badge > 0 && (
        <span className="absolute right-1 top-0 min-w-4 rounded-full bg-rose-600 px-1 text-center text-[9px] leading-4 text-white">
          {badge}
        </span>
      )}
    </button>
  );
}
function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}
function SectionTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
      <div>
        <h2 className="text-lg font-bold text-slate-950">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
function TextInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
}: {
  label: string;
  value: string | number | null | undefined;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}
function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      <textarea
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className={inputClass}
      />
    </label>
  );
}
function ActionButtons({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="flex gap-2">
      <button
        onClick={onEdit}
        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
      >
        Edit
      </button>
      {onDelete && (
        <button
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-3 w-3" />
          Delete
        </button>
      )}
    </div>
  );
}

function Appointments({
  appointments,
  all,
  doctors,
  closedDates,
  selected,
  setSelected,
  view,
  setView,
  search,
  setSearch,
  newCount,
  update,
  save,
  calendarMode,
  setCalendarMode,
  calendarDate,
  setCalendarDate,
  clinic,
}: {
  appointments: Appointment[];
  all: Appointment[];
  doctors: Doctor[];
  closedDates: { closed_date: string; reason: string | null }[];
  selected: Appointment | null;
  setSelected: (value: Appointment | null) => void;
  view: AppointmentView;
  setView: (value: AppointmentView) => void;
  search: string;
  setSearch: (value: string) => void;
  newCount: number;
  update: (appointment: Appointment, status: string) => void;
  save: (
    id: string,
    payload: Partial<Appointment>,
    success: string,
  ) => Promise<boolean>;
  calendarMode: "day" | "week";
  setCalendarMode: (value: "day" | "week") => void;
  calendarDate: string;
  setCalendarDate: (value: string) => void;
  clinic: ClinicSettings;
}) {
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [showHowItWorks, setShowHowItWorks] = useState(true);
  const [openMenu, setOpenMenu] = useState<{
    appointmentId: string;
    left: number;
    top: number;
  } | null>(null);
  useEffect(() => {
    try {
      setShowHowItWorks(
        window.localStorage.getItem("suvida-admin-how-it-works-dismissed") !==
          "true",
      );
    } catch (storageError) {
      console.error(
        "[Admin] Could not read receptionist tip preference:",
        storageError,
      );
    }
  }, []);
  useEffect(() => {
    if (!openMenu) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        !target.closest("[data-appointment-more]")
      )
        setOpenMenu(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    const closeOnViewportChange = () => setOpenMenu(null);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("scroll", closeOnViewportChange, true);
    window.addEventListener("resize", closeOnViewportChange);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("scroll", closeOnViewportChange, true);
      window.removeEventListener("resize", closeOnViewportChange);
    };
  }, [openMenu]);
  const toggleMoreMenu = (
    event: ReactMouseEvent<HTMLButtonElement>,
    appointmentId: string,
  ) => {
    if (openMenu?.appointmentId === appointmentId) {
      setOpenMenu(null);
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const menuWidth = 208;
    const menuHeight = 224;
    const left = Math.max(
      12,
      Math.min(bounds.right - menuWidth, window.innerWidth - menuWidth - 12),
    );
    const below = bounds.bottom + 8;
    const top =
      below + menuHeight <= window.innerHeight - 12
        ? below
        : Math.max(12, bounds.top - menuHeight - 8);
    setOpenMenu({ appointmentId, left, top });
  };
  const runMoreAction = (action: () => void) => {
    setOpenMenu(null);
    action();
  };
  const shownAppointments = appointments.filter(
    (item) =>
      (doctorFilter === "all" || item.doctor_id === doctorFilter) &&
      (!dateFilter ||
        (item.confirmed_date || item.preferred_date) === dateFilter),
  );
  const tabs: {
    id: AppointmentView;
    label: string;
    count: number;
    hint: string;
  }[] = [
    {
      id: "needs_action",
      label: "Needs action",
      count: newCount,
      hint: "Patients waiting for confirmation",
    },
    {
      id: "today",
      label: "Today",
      count: all.filter(
        (item) => (item.confirmed_date || item.preferred_date) === localDate(),
      ).length,
      hint: "Appointments scheduled for today",
    },
    {
      id: "upcoming",
      label: "Upcoming",
      count: all.filter(
        (item) =>
          item.status === "confirmed" &&
          (item.confirmed_date || item.preferred_date) > localDate(),
      ).length,
      hint: "Confirmed future appointments",
    },
    {
      id: "completed",
      label: "Completed",
      count: all.filter((item) => item.status === "completed").length,
      hint: "Appointments already completed",
    },
    {
      id: "cancelled",
      label: "Cancelled",
      count: all.filter((item) => item.status === "cancelled").length,
      hint: "Appointments that were cancelled",
    },
    { id: "all", label: "All", count: all.length, hint: "Every appointment" },
  ];
  const exportCsv = () => {
    const header = [
      "Booking ID",
      "Name",
      "Phone",
      "Email",
      "Specialty",
      "Doctor",
      "Requested date",
      "Requested time",
      "Status",
      "Notes",
    ];
    const rows = shownAppointments.map((item) => [
      item.booking_code || "",
      item.full_name,
      item.phone,
      item.email || "",
      item.specialty,
      doctors.find((d) => d.id === item.doctor_id)?.name || "",
      item.preferred_date,
      timeLabel(item.preferred_time),
      item.status,
      item.notes || "",
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `suvida-appointments-${localDate()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            aria-pressed={view === item.id}
            className={`rounded-2xl border p-4 text-left shadow-sm backdrop-blur-md transition ${
              view === item.id
                ? "border-[#0F9D8A]/30 bg-white/80 ring-2 ring-[#0F9D8A]/15"
                : "border-white/80 bg-white/55 hover:bg-white/75"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-800">{item.label}</p>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  item.id === "needs_action"
                    ? "bg-amber-100 text-amber-800"
                    : view === item.id
                      ? "bg-[#0F9D8A]/10 text-[#0F9D8A]"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.count}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              {item.hint}
            </p>
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-600">
        {view === "needs_action"
          ? "These patients are waiting for you to confirm their appointment."
          : view === "today"
            ? "Here are the appointments scheduled for today."
            : view === "upcoming"
              ? "These patients have confirmed upcoming appointments."
              : view === "completed"
                ? "These appointments have been completed."
                : view === "cancelled"
                  ? "These appointments have been cancelled."
                  : "All appointments are shown here."}
      </p>
      {showHowItWorks && (
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-white/80 bg-white/60 p-4 shadow-sm backdrop-blur-xl">
          <div className="grid flex-1 gap-4 sm:grid-cols-3">
            {[
              {
                title: "Review the request",
                icon: ClipboardList,
              },
              {
                title: "Choose a doctor and time",
                icon: CalendarCheck2,
              },
              {
                title: "Confirm and message",
                icon: MessageCircle,
              },
            ].map(({ title, icon: StepIcon }, index) => (
              <div key={title} className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A]">
                  <StepIcon className="h-4 w-4" />
                </span>
                <p className="text-sm font-semibold text-slate-700">
                  <span className="mr-1 text-[#0F9D8A]">{index + 1}.</span>
                  {title}
                </p>
              </div>
            ))}
          </div>
          <button
            type="button"
            aria-label="Dismiss appointment steps"
            onClick={() => {
              setShowHowItWorks(false);
              try {
                window.localStorage.setItem(
                  "suvida-admin-how-it-works-dismissed",
                  "true",
                );
              } catch (storageError) {
                console.error(
                  "[Admin] Could not save receptionist tip preference:",
                  storageError,
                );
              }
            }}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <Card>
        <div className="mb-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Appointments</h2>
            <p className="mt-1 text-sm text-slate-500">
              Click a booking to review, confirm, reschedule, or contact the
              patient.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-bold"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={() => {
                if (
                  typeof Notification !== "undefined" &&
                  Notification.permission === "default"
                )
                  void Notification.requestPermission();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-bold"
            >
              <Bell className="h-4 w-4" />
              Enable alerts
            </button>
          </div>
        </div>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, phone or Booking ID"
            className={`${inputClass.replace("mt-1.5 ", "")} min-w-0 flex-1`}
          />
          <select
            value={doctorFilter}
            onChange={(event) => setDoctorFilter(event.target.value)}
            className={`${inputClass.replace("mt-1.5 ", "")} sm:w-52`}
          >
            <option value="all">All doctors</option>
            {doctors.map((item) => (
              <option key={item.id} value={item.id}>
                {formatDoctorName(item.name)}
              </option>
            ))}
          </select>
          <input
            type="date"
            aria-label="Filter appointments by date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className={`${inputClass.replace("mt-1.5 ", "")} sm:w-44`}
          />
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setDoctorFilter("all");
              setDateFilter("");
            }}
            className="shrink-0 px-2 py-2 text-xs font-semibold text-[#0F9D8A] hover:underline"
          >
            Clear filters
          </button>
        </div>
        <div className="space-y-3">
          {shownAppointments.map((item) => {
            const doctor = doctors.find((entry) => entry.id === item.doctor_id);
            const appointmentDate =
              item.confirmed_date || item.preferred_date;
            const appointmentTime =
              item.confirmed_time || item.preferred_time;
            const overdue =
              item.status === "new" && appointmentDate < localDate();
            const statusUrl = `${(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "")}/booking-status?code=${encodeURIComponent(item.booking_code || "")}`;
            const badgeClass =
              item.status === "new"
                ? "bg-amber-100 text-amber-800"
                : item.status === "confirmed"
                  ? "bg-[#0F9D8A]/10 text-[#0F9D8A]"
                  : item.status === "cancelled"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-slate-100 text-slate-600";
            const initialsClass =
              item.status === "new"
                ? "bg-amber-100 text-amber-800"
                : item.status === "confirmed"
                  ? "bg-[#0F9D8A]/10 text-[#0F9D8A]"
                  : item.status === "cancelled"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-slate-100 text-slate-600";
            const whatsappText = encodeURIComponent(
              `Namaste ${item.full_name}, Suvida Medix here regarding your appointment ${item.booking_code || ""}.\n\nCheck your booking status: ${statusUrl}`,
            );
            return (
              <article
                key={item.id}
                onClick={() => setSelected(item)}
                onKeyDown={(event) => {
                  if (
                    event.target === event.currentTarget &&
                    (event.key === "Enter" || event.key === " ")
                  ) {
                    event.preventDefault();
                    setSelected(item);
                  }
                }}
                tabIndex={0}
                aria-label={`Open appointment for ${item.full_name}`}
                className={`cursor-pointer rounded-2xl border p-3 shadow-sm transition hover:border-[#0F9D8A]/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D8A]/40 sm:p-4 ${
                  selected?.id === item.id
                    ? "border-[#0F9D8A]/40 bg-white/80"
                    : "border-white/80 bg-white/55"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${initialsClass}`}>
                      {patientInitials(item.full_name)}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelected(item);
                          }}
                          className="text-left text-lg font-bold leading-tight text-slate-900 hover:text-[#0F9D8A] focus-visible:outline-none focus-visible:underline"
                        >
                          {item.full_name}
                        </button>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${badgeClass}`}>
                          {item.status === "new"
                            ? "New"
                            : item.status.replace("_", " ")}
                        </span>
                        {overdue && (
                          <span className="rounded-full bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-700">
                            Overdue
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <a
                          href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}
                          onClick={(event) => event.stopPropagation()}
                          className="font-semibold text-[#0F9D8A] hover:underline"
                        >
                          {item.phone}
                        </a>
                        <span className="text-slate-500">
                          Booking ID: {item.booking_code || "Not available"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                          <CalendarDays className="h-4 w-4 text-[#0F9D8A]" />
                          {new Date(`${appointmentDate}T12:00:00`).toLocaleDateString(
                            "en-GB",
                            { weekday: "short", day: "numeric", month: "short" },
                          )}{" "}
                          · {timeLabel(appointmentTime)}
                        </span>
                        <span className="text-slate-600">{item.specialty}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100/80 py-0.5 pl-1 pr-2.5 text-[11px] font-medium text-slate-600">
                        {doctor ? (
                          <>
                            <DoctorThumbnail doctor={doctor} tiny />
                            with {formatDoctorName(doctor.name)}
                          </>
                        ) : (
                          "Doctor not assigned yet"
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                    {item.status === "new" && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelected(item);
                        }}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--theme-primary)] px-5 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-[var(--theme-primary-hover)]"
                      >
                        <Check className="h-4 w-4" />
                        Confirm
                      </button>
                    )}
                    {item.status === "confirmed" && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          void update(item, "completed");
                        }}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-4 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-[#0b8878]"
                      >
                        <Check className="h-4 w-4" />
                        Mark completed
                      </button>
                    )}
                    <a
                      href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Call ${item.full_name}`}
                      title="Call"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/75 text-slate-700 shadow-sm transition hover:bg-white"
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                    <a
                      href={`https://wa.me/${(clinic.whatsapp_number || item.phone).replace(/\D/g, "")}?text=${whatsappText}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        notify.info("WhatsApp opened");
                      }}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`WhatsApp ${item.full_name}`}
                      title="WhatsApp"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0F9D8A]/20 bg-[#0F9D8A]/5 text-[#0F9D8A] transition hover:bg-[#0F9D8A]/10"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                    <div data-appointment-more className="relative">
                      <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={openMenu?.appointmentId === item.id}
                        aria-label="More appointment actions"
                        title="More actions"
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleMoreMenu(event, item.id);
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/75 text-slate-700 shadow-sm transition hover:bg-white"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                      {openMenu?.appointmentId === item.id && (
                        <div
                          role="menu"
                          data-appointment-more
                          style={{
                            position: "fixed",
                            left: openMenu.left,
                            top: openMenu.top,
                          }}
                          className="z-[70] max-h-[calc(100vh-24px)] w-52 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                        >
                          {["new", "confirmed"].includes(item.status) && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(event) => {
                                event.stopPropagation();
                                runMoreAction(() => setSelected(item));
                              }}
                              className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Change time
                            </button>
                          )}
                          {item.status === "confirmed" && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(event) => {
                                event.stopPropagation();
                                runMoreAction(() =>
                                  void update(item, "no_show"),
                                );
                              }}
                              className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                              No-show
                            </button>
                          )}
                          {["new", "confirmed"].includes(item.status) && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(event) => {
                                event.stopPropagation();
                                runMoreAction(() =>
                                  void update(item, "cancelled"),
                                );
                              }}
                              className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={(event) => {
                              event.stopPropagation();
                              runMoreAction(() => setSelected(item));
                            }}
                            className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Details
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          {shownAppointments.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
              {view === "needs_action"
                ? "You’re all caught up. There are no appointments waiting for confirmation."
                : view === "today"
                  ? "There are no appointments scheduled for today."
                  : view === "upcoming"
                    ? "There are no upcoming confirmed appointments yet."
                    : view === "completed"
                      ? "No appointments have been completed yet."
                      : view === "cancelled"
                        ? "There are no cancelled appointments."
                        : "No appointments match these filters. Try clearing the filters or searching again."}
            </p>
          )}
        </div>
      </Card>
      <CalendarView
        appointments={all}
        doctors={doctors}
        mode={calendarMode}
        setMode={setCalendarMode}
        date={calendarDate}
        setDate={setCalendarDate}
      />
      {selected && (
        <AppointmentPanel
          key={selected.id}
          appointment={selected}
          doctors={doctors}
          appointments={all}
          closedDates={closedDates}
          clinic={clinic}
          close={() => setSelected(null)}
          update={update}
          save={save}
        />
      )}
    </div>
  );
}

function AppointmentPanel({
  appointment,
  doctors,
  appointments,
  closedDates,
  clinic,
  close,
  update,
  save,
}: {
  appointment: Appointment;
  doctors: Doctor[];
  appointments: Appointment[];
  closedDates: { closed_date: string; reason: string | null }[];
  clinic: ClinicSettings;
  close: () => void;
  update: (appointment: Appointment, status: string) => void;
  save: (
    id: string,
    payload: Partial<Appointment>,
    success: string,
  ) => Promise<boolean>;
}) {
  const [doctorId, setDoctorId] = useState(appointment.doctor_id || "");
  const [date, setDate] = useState(appointment.preferred_date);
  const [time, setTime] = useState(appointment.preferred_time?.slice(0, 5) || "");
  const [notes, setNotes] = useState(appointment.admin_notes || "");
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [editingConfirmed, setEditingConfirmed] = useState(
    appointment.status === "new" || appointment.status === "confirmed",
  );
  const notesInitialized = useRef(false);
  const doctor = doctors.find((item) => item.id === doctorId);
  const slots = slotsForDoctor(
    doctor,
    date,
    appointments,
    closedDates,
    appointment.id,
  );
  const slotOptions = slots;
  const specialtyDoctors = doctors
    .filter(
      (item) =>
        (item.is_active || item.id === appointment.doctor_id) &&
        (item.department ?? "").toLowerCase() ===
          (appointment.specialty ?? "").toLowerCase(),
    )
    .sort(
      (first, second) =>
        Number(first.id !== appointment.doctor_id) -
        Number(second.id !== appointment.doctor_id),
    );
  const whatsapp = (clinic.whatsapp_number || appointment.phone).replace(
    /\D/g,
    "",
  );
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
    .replace(/\/+$/, "");
  const statusUrl = `${siteUrl}/booking-status?code=${encodeURIComponent(appointment.booking_code || "")}`;
  const message = encodeURIComponent(
    `Namaste ${appointment.full_name}, your appointment at Suvida Medix with ${doctor?.name || "our doctor"} is ${appointment.status === "cancelled" ? `cancelled. Reason: ${appointment.cancel_reason || "Please contact the clinic"}` : `confirmed for ${dateLabel(date)} at ${timeLabel(time)}. Booking ID: ${appointment.booking_code || "pending"}.`}\n\nCheck your booking status: ${statusUrl}\n\nनमस्ते ${appointment.full_name}, Suvida Medix मा तपाईंको भेट ${doctor?.name || "डाक्टर"} सँग ${appointment.status === "cancelled" ? "रद्द गरिएको छ" : `${dateLabel(date)} ${timeLabel(time)} मा निश्चित गरिएको छ`}। Booking ID: ${appointment.booking_code || "pending"}।`,
  );
  const confirmReason = !doctorId
    ? "Choose a doctor first"
    : !date || date < localDate()
      ? "Choose a future date first"
      : !time || !slots.includes(time)
        ? "Choose an available time first"
        : "";
  const statusClass =
    appointment.status === "new"
    ? "bg-amber-100 text-amber-800"
    : appointment.status === "confirmed"
      ? "bg-[#0F9D8A]/10 text-[#0F9D8A]"
      : appointment.status === "completed"
        ? "bg-slate-800 text-white"
        : appointment.status === "cancelled"
          ? "bg-rose-100 text-rose-700"
          : "bg-slate-100 text-slate-600";
  useEffect(() => {
    if (!notesInitialized.current) {
      notesInitialized.current = true;
      return;
    }
    if (notes === (appointment.admin_notes || "")) return;
    const timer = window.setTimeout(() => {
      void save(
        appointment.id,
        { admin_notes: notes || null },
        "Internal notes saved.",
      );
    }, 700);
    return () => window.clearTimeout(timer);
  }, [notes, appointment.admin_notes, appointment.id, save]);
  const saveBooking = async () => {
    if (
      !doctorId ||
      !date ||
      date < localDate() ||
      !time ||
      !slots.includes(time)
    )
      return;
    const saved = await save(
      appointment.id,
      {
        doctor_id: doctorId,
        confirmed_date: date,
        confirmed_time: time,
        status: "confirmed",
        admin_notes: notes || null,
      },
      "Appointment confirmed and saved.",
    );
    if (saved) setJustConfirmed(true);
  };
  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/30"
      onClick={close}
    >
      <aside
        className="h-full w-full max-w-2xl overflow-y-auto border-l border-white/80 bg-white/95 p-5 shadow-2xl backdrop-blur-xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-bold ${statusClass}`}>
              {patientInitials(appointment.full_name)}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-[#0F9D8A]">
                Appointment details
              </p>
              <h2 className="mt-1 truncate text-xl font-bold text-slate-950 sm:text-2xl">
                {appointment.full_name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">
                  {appointment.booking_code || "No Booking ID"}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusClass}`}>
                  {appointment.status === "new"
                    ? "New"
                    : appointment.status.replace("_", " ")}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close appointment details"
            onClick={close}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={`tel:${appointment.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--theme-primary)] px-6 text-sm font-bold text-white shadow-sm transition hover:-translate-y-px hover:shadow-md"
          >
            <Phone className="h-4 w-4" />
            Call
          </a>
          <a
            href={`https://wa.me/${whatsapp}?text=${message}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => notify.info("WhatsApp opened")}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#0F9D8A]/20 bg-[#0F9D8A]/5 px-6 text-sm font-bold text-[#0F9D8A] transition hover:bg-[#0F9D8A]/10"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>

        <div className="mt-5 rounded-2xl border border-white/80 bg-slate-50/80 p-4 text-sm">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-600">
            <p>
              <strong className="text-slate-800">Phone:</strong>{" "}
              <a href={`tel:${appointment.phone}`} className="text-[#0F9D8A]">
                {appointment.phone}
              </a>
            </p>
            {appointment.email && (
              <p>
                <strong className="text-slate-800">Email:</strong>{" "}
                {appointment.email}
              </p>
            )}
          </div>
          <p className="mt-2 text-slate-600">
            <strong className="text-slate-800">Specialty:</strong>{" "}
            {appointment.specialty}
          </p>
          <p className="mt-2 text-slate-600">
            <strong className="text-slate-800">
              {appointment.status === "confirmed" ? "Confirmed" : "Requested"}:
            </strong>{" "}
            {dateLabel(
              appointment.confirmed_date || appointment.preferred_date,
            )}{" "}
            ·{" "}
            {timeLabel(
              appointment.confirmed_time || appointment.preferred_time,
            )}
          </p>
          {appointment.notes && (
            <p className="mt-3 rounded-xl border border-white/80 bg-white/70 p-3 leading-5 text-slate-600">
              <strong className="text-slate-800">Patient notes:</strong>{" "}
              {appointment.notes}
            </p>
          )}
        </div>

        {(justConfirmed ||
          (appointment.status !== "new" && !editingConfirmed)) ? (
          <div className="mt-5 rounded-2xl border border-[#0F9D8A]/20 bg-[#0F9D8A]/5 p-4">
            <p className="font-bold capitalize text-slate-800">
              {appointment.status === "confirmed" || justConfirmed
                ? "Appointment confirmed"
                : `Appointment ${appointment.status.replace("_", " ")}`}
            </p>
            <a
              href={`https://wa.me/${whatsapp}?text=${message}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => notify.info("WhatsApp opened")}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0F9D8A] px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-px hover:shadow-md"
            >
              <MessageCircle className="h-5 w-5" />
              Send WhatsApp to patient
            </a>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <section>
              <h3 className="text-sm font-bold text-slate-900">
                Step 1 – Choose a doctor
              </h3>
              {specialtyDoctors.length ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {specialtyDoctors.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={doctorId === item.id}
                      onClick={() => {
                        setDoctorId(item.id);
                        setTime("");
                      }}
                      className={`flex min-h-[76px] items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        doctorId === item.id
                          ? "border-[#0F9D8A]/35 bg-[#0F9D8A]/5 ring-2 ring-[#0F9D8A]/10"
                          : "border-white/80 bg-white/65 hover:bg-white"
                      }`}
                    >
                      <DoctorThumbnail doctor={item} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-800">
                          {formatDoctorName(item.name)}
                        </span>
                        <span className="mt-1 block truncate text-xs text-slate-500">
                          {item.title || item.department}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  No active doctors are available for this specialty.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-white/80 bg-white/55 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Step 2 – Choose date and time
              </h3>
              <label className="mt-3 block text-xs font-semibold text-slate-600">
                Appointment date
                <input
                  type="date"
                  min={localDate()}
                  value={date}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setTime("");
                  }}
                  className={`${inputClass.replace("mt-1.5 ", "")} mt-2`}
                />
              </label>
              {doctorId && date ? (
                slotOptions.length ? (
                  <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                    {slotOptions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={time === item}
                        onClick={() => setTime(item)}
                        className={`h-9 rounded-full border px-2 text-[13px] font-semibold transition-colors ${
                          time === item
                            ? "border-[var(--theme-primary)] bg-[var(--theme-primary)] text-white shadow-sm"
                            : "border-white/80 bg-white/65 text-slate-700 hover:border-[#0F9D8A]/40"
                        }`}
                      >
                        {formatDoctorTime(item)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    No free times for this doctor on this date.
                  </p>
                )
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  Choose a doctor to see available times.
                </p>
              )}
            </section>

            <div>
              <button
                type="button"
                onClick={() => void saveBooking()}
                disabled={Boolean(confirmReason)}
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--theme-primary)] px-5 text-sm font-bold text-white shadow-md transition hover:-translate-y-px hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Check className="h-5 w-5" />
                {appointment.status === "confirmed"
                  ? "Save appointment changes"
                  : "Confirm appointment"}
              </button>
              {confirmReason && (
                <p className="mt-2 text-center text-xs font-semibold text-rose-700">
                  {confirmReason}
                </p>
              )}
            </div>
          </div>
        )}

        <section className="mt-6 border-t border-slate-200/80 pt-5">
          <h3 className="text-sm font-bold text-slate-900">Internal notes</h3>
          <label className="mt-2 block text-xs text-slate-500">
            Notes for clinic staff (saved automatically)
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              className={`${inputClass.replace("mt-1.5 ", "")} mt-2`}
            />
          </label>
        </section>

        <section className="mt-6 border-t border-slate-200/80 pt-5">
          <h3 className="text-sm font-bold text-slate-900">Other actions</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {appointment.status === "confirmed" && (
              <button
                type="button"
                onClick={() => {
                  setEditingConfirmed(true);
                  setJustConfirmed(false);
                }}
                className="min-h-11 rounded-full border border-white/80 bg-white/75 px-4 text-xs font-bold text-slate-700 transition hover:bg-white disabled:opacity-50"
              >
                Reschedule
              </button>
            )}
            <button
              type="button"
              onClick={() => void update(appointment, "completed")}
              className="min-h-11 rounded-full bg-slate-800 px-4 text-xs font-bold text-white"
            >
              Mark completed
            </button>
            <button
              type="button"
              onClick={() => void update(appointment, "no_show")}
              className="min-h-11 rounded-full border border-white/80 bg-white/75 px-4 text-xs font-bold text-slate-700"
            >
              No-show
            </button>
            <button
              type="button"
              onClick={() => void update(appointment, "cancelled")}
              className="min-h-11 rounded-full border border-rose-200 bg-rose-50/70 px-4 text-xs font-bold text-rose-700"
            >
              Cancel
            </button>
          </div>
        </section>
      </aside>
    </div>
  );
}

function CalendarView({
  appointments,
  doctors,
  mode,
  setMode,
  date,
  setDate,
}: {
  appointments: Appointment[];
  doctors: Doctor[];
  mode: "day" | "week";
  setMode: (value: "day" | "week") => void;
  date: string;
  setDate: (value: string) => void;
}) {
  const dates = Array.from({ length: mode === "day" ? 1 : 7 }, (_, index) => {
    const value = new Date(`${date}T12:00:00`);
    value.setDate(value.getDate() + index);
    return localDate(value);
  });
  const confirmed = appointments.filter(
    (item) =>
      item.status === "confirmed" && dates.includes(item.confirmed_date || ""),
  );
  return (
    <Card className="border border-white/80 bg-white/60 shadow-sm backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-950">Today&apos;s schedule</h2>
          <p className="mt-1 text-sm text-slate-500">
            Confirmed appointments, shown in local time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-white/80 bg-white/55 p-1">
            {(["day", "week"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${
                  mode === value
                    ? "bg-[var(--theme-primary)] text-white shadow-sm"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <input
            type="date"
            aria-label="Schedule date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="min-h-10 rounded-full border border-white/80 bg-white/70 px-3 text-xs text-slate-700"
          />
        </div>
      </div>
      {mode === "day" ? (
        <div className="mt-5">
          {confirmed.length === 0 ? (
            <p className="rounded-2xl border border-white/80 bg-white/50 px-4 py-8 text-center text-sm text-slate-500">
              No confirmed appointments for this day.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/70">
              {[...confirmed]
                .sort((a, b) =>
                  (a.confirmed_time || "").localeCompare(
                    b.confirmed_time || "",
                  ),
                )
                .map((item) => {
                  const doctor = doctors.find(
                    (entry) => entry.id === item.doctor_id,
                  );
                  return (
                    <div
                      key={item.id}
                      className="grid gap-3 py-4 sm:grid-cols-[110px_1fr_auto] sm:items-center"
                    >
                      <p className="text-base font-bold text-slate-800">
                        {timeLabel(item.confirmed_time)}
                      </p>
                      <div>
                        <p className="font-bold text-slate-900">
                          {item.full_name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.booking_code || "No Booking ID"} ·{" "}
                          {item.specialty}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 sm:min-w-48">
                        {doctor && (
                          <DoctorThumbnail doctor={doctor} small />
                        )}
                        <div>
                          <p className="text-xs font-semibold text-slate-700">
                            {doctor?.name || "No doctor assigned"}
                          </p>
                          <span className="mt-1 inline-flex rounded-full bg-[#0F9D8A]/10 px-2 py-0.5 text-[10px] font-bold text-[#0F9D8A]">
                            Confirmed
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      ) : (
        <div className="no-scrollbar mt-5 grid grid-cols-7 gap-2 overflow-x-auto pb-2">
          {dates.map((day) => {
            const dayAppointments = confirmed
              .filter((item) => item.confirmed_date === day)
              .sort((a, b) =>
                (a.confirmed_time || "").localeCompare(
                  b.confirmed_time || "",
                ),
              );
            return (
              <div
                key={day}
                className="min-h-48 min-w-[120px] rounded-2xl border border-white/80 bg-white/50 p-2"
              >
                <p className="border-b border-slate-200/70 pb-2 text-center text-[11px] font-bold text-slate-700">
                  {new Date(`${day}T12:00:00`).toLocaleDateString(undefined, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </p>
                <div className="mt-2 space-y-2">
                  {dayAppointments.map((item) => {
                    const doctor = doctors.find(
                      (entry) => entry.id === item.doctor_id,
                    );
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#0F9D8A]/10 bg-[#0F9D8A]/5 p-2"
                      >
                        <p className="text-[10px] font-bold text-[#0F9D8A]">
                          {timeLabel(item.confirmed_time)}
                        </p>
                        <p className="mt-1 truncate text-[11px] font-bold text-slate-800">
                          {item.full_name}
                        </p>
                        <div className="mt-1 flex items-center gap-1">
                          {doctor && (
                            <DoctorThumbnail doctor={doctor} small />
                          )}
                          <p className="truncate text-[10px] text-slate-500">
                            {doctor?.name || "No doctor"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function doctorInitials(name: string) {
  const parts = name
    .replace(/^dr\.?\s*/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return (
    parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : parts[0]?.[0] || "?"
  ).toUpperCase();
}

function patientInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : parts[0]?.slice(0, 2) || "?"
  ).toUpperCase();
}

function DoctorThumbnail({
  doctor,
  small = false,
  tiny = false,
}: {
  doctor: Doctor;
  small?: boolean;
  tiny?: boolean;
}) {
  const [failed, setFailed] = useState(!doctor.photo_url);
  useEffect(() => {
    setFailed(!doctor.photo_url);
  }, [doctor.id, doctor.photo_url]);
  return (
    <div
      key={`${doctor.id}-${doctor.photo_url || "no-photo"}`}
      className={`relative flex ${
        tiny
          ? "h-5 w-5 text-[7px]"
          : small
            ? "h-8 w-8 text-[10px]"
            : "h-14 w-14 text-sm"
      } shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 font-bold text-slate-600`}
    >
      {doctor.photo_url && !failed ? (
        <Image
          src={optimizedLocalImage(doctor.photo_url)}
          alt={`${formatDoctorName(doctor.name)} photo`}
          fill
          sizes={tiny ? "20px" : small ? "32px" : "56px"}
          quality={90}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        doctorInitials(doctor.name)
      )}
    </div>
  );
}

function Doctors({
  doctors,
  specialties,
  editing,
  setEditing,
  save,
  saving,
  toggle,
  remove,
  move,
  upload,
  uploadWarning,
  setUploadWarning,
}: {
  doctors: Doctor[];
  specialties: Specialty[];
  editing: Partial<Doctor> | null;
  setEditing: Dispatch<SetStateAction<Partial<Doctor> | null>>;
  save: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  saving: boolean;
  toggle: (doctor: Doctor) => void;
  remove: (table: "doctors" | "specialties", id: string, name: string) => void;
  move: (
    table: "doctors" | "specialties",
    items: { id: string; display_order: number }[],
    index: number,
    direction: -1 | 1,
  ) => void;
  upload: (file: File) => Promise<string>;
  uploadWarning: string;
  setUploadWarning: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  return (
    <Card>
      <SectionTitle
        title="Doctors"
        description="Manage doctors and their appointment availability."
        action={
          <button
            onClick={() => {
              setEditing(emptyDoctor());
            }}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add doctor
          </button>
        }
      />
      {editing && (
        <form
          onSubmit={save}
          className="mb-5 grid gap-4 rounded-xl border border-teal-100 bg-teal-50/50 p-4 md:grid-cols-2"
        >
          <TextInput
            label="Name"
            value={editing.name}
            onChange={(value) => setEditing({ ...editing, name: value })}
          />
          <TextInput
            label="Title"
            value={editing.title}
            onChange={(value) => setEditing({ ...editing, title: value })}
          />
          <label className="block text-xs font-semibold text-slate-500">
            Department <span className="text-rose-500">*</span>
            <select
              required
              value={editing.department ?? ""}
              onChange={(event) =>
                setEditing({ ...editing, department: event.target.value })
              }
              className={inputClass}
            >
              <option value="">Choose a specialty</option>
              {specialties
                .filter((item) => item.name?.trim())
                .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
                .map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
            </select>
          </label>
          <TextInput
            label="Display order"
            type="number"
            value={editing.display_order}
            onChange={(value) =>
              setEditing({ ...editing, display_order: Number(value) })
            }
          />
          <TextInput
            label="Gender"
            value={editing.gender}
            onChange={(value) => setEditing({ ...editing, gender: value })}
          />
          <TextInput
            label="Profile slug"
            value={editing.slug}
            placeholder="auto-generated-from-name"
            onChange={(value) => setEditing({ ...editing, slug: value })}
          />
          <TextInput
            label="Qualifications"
            value={editing.qualifications}
            placeholder="MBBS, MD (Internal Medicine)"
            onChange={(value) =>
              setEditing({ ...editing, qualifications: value })
            }
          />
          <TextInput
            label="Experience (years)"
            type="number"
            value={editing.experience_years}
            onChange={(value) =>
              setEditing({ ...editing, experience_years: Number(value) })
            }
          />
          <TextInput
            label="NMC registration number"
            value={editing.nmc_number}
            onChange={(value) => setEditing({ ...editing, nmc_number: value })}
          />
          <TextInput
            label="Languages"
            value={editing.languages}
            placeholder="Nepali, English, Hindi"
            onChange={(value) => setEditing({ ...editing, languages: value })}
          />
          <TextArea
            label="Description"
            value={editing.description}
            onChange={(value) => setEditing({ ...editing, description: value })}
          />
          <TextArea
            label="About / long bio"
            value={editing.about}
            onChange={(value) => setEditing({ ...editing, about: value })}
          />
          <div>
            <TextInput
              label="Photo URL"
              value={editing.photo_url}
              onChange={(value) => setEditing({ ...editing, photo_url: value })}
            />
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-teal-700">
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload photo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                className="hidden"
                disabled={uploading}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setUploadWarning("");
                  setUploading(true);
                  const toastId = notify.loading("Uploading photo...");
                  try {
                    setUploadWarning(await getImageSizeWarning(file, 600, 600));
                    const url = await upload(file);
                    setEditing((current) =>
                      current ? { ...current, photo_url: url } : current,
                    );
                    notify.dismiss(toastId);
                    notify.success("Doctor photo uploaded.");
                  } catch (error) {
                    console.error("[Admin] Doctor photo upload failed:", error);
                    notify.dismiss(toastId);
                    notify.error("Photo upload failed.", {
                      description:
                        error instanceof Error ? error.message : String(error),
                    });
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
            <p className="mt-1 text-[11px] text-slate-500">
            Recommended photo size: 600×600px. Maximum file size: 4MB.
            </p>
            {uploadWarning && (
            <p role="status" className="mt-1 text-xs text-amber-700">
              {uploadWarning}
            </p>
            )}
            {editing.photo_url && (
              <div className="relative mt-3 h-32 w-32 overflow-hidden rounded-full bg-slate-100">
                <Image
                  src={optimizedLocalImage(editing.photo_url)}
                  alt="Doctor preview"
                  fill
                  quality={90}
                  className="object-cover"
                  sizes="(max-width: 768px) 128px, 128px"
                />
              </div>
            )}
            {editing.photo_url && (
              <button
                type="button"
                onClick={() =>
                  setEditing((current) =>
                    current ? { ...current, photo_url: "" } : current,
                  )
                }
                className="mt-2 text-xs font-semibold text-rose-600"
              >
                Remove photo
              </button>
            )}
          </div>
          <TextInput
            label="Working days e.g. Sun-Fri"
            value={editing.available_days}
            onChange={(value) =>
              setEditing({ ...editing, available_days: value })
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              label="Start time"
              type="time"
              value={editing.start_time}
              onChange={(value) =>
                setEditing({ ...editing, start_time: value })
              }
            />
            <TextInput
              label="End time"
              type="time"
              value={editing.end_time}
              onChange={(value) => setEditing({ ...editing, end_time: value })}
            />
          </div>
          <TextInput
            label="Slot length (minutes)"
            type="number"
            value={editing.slot_minutes}
            onChange={(value) =>
              setEditing({ ...editing, slot_minutes: Number(value) })
            }
          />
          <TextInput
            label="Max patients per slot"
            type="number"
            value={editing.max_patients_per_slot}
            onChange={(value) =>
              setEditing({ ...editing, max_patients_per_slot: Number(value) })
            }
          />
          <TextInput
            label="Consultation fee (NPR)"
            type="number"
            value={editing.consultation_fee}
            onChange={(value) =>
              setEditing({ ...editing, consultation_fee: Number(value) })
            }
          />
          <TextInput
            label="OPD note"
            value={editing.opd_note}
            placeholder="Sun-Fri, 9 AM - 1 PM"
            onChange={(value) => setEditing({ ...editing, opd_note: value })}
          />
          <div className="rounded-xl border border-slate-200 bg-white p-3 md:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-500">
                Education
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    education: [
                      ...(editing.education || []),
                      { degree: "", institute: "", year: "" },
                    ],
                  })
                }
                className="text-xs font-bold text-teal-700"
              >
                <Plus className="mr-1 inline h-3.5 w-3.5" /> Add education
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {(editing.education || []).map((item, index) => (
                <div
                  key={index}
                  className="grid gap-2 md:grid-cols-[1fr_1fr_100px_auto]"
                >
                  <input
                    value={item.degree}
                    placeholder="Degree"
                    onChange={(event) => {
                      const next = [...(editing.education || [])];
                      next[index] = {
                        ...next[index],
                        degree: event.target.value,
                      };
                      setEditing({ ...editing, education: next });
                    }}
                    className={inputClass.replace("mt-1.5 ", "")}
                  />
                  <input
                    value={item.institute}
                    placeholder="Institute"
                    onChange={(event) => {
                      const next = [...(editing.education || [])];
                      next[index] = {
                        ...next[index],
                        institute: event.target.value,
                      };
                      setEditing({ ...editing, education: next });
                    }}
                    className={inputClass.replace("mt-1.5 ", "")}
                  />
                  <input
                    value={item.year}
                    placeholder="Year"
                    onChange={(event) => {
                      const next = [...(editing.education || [])];
                      next[index] = {
                        ...next[index],
                        year: event.target.value,
                      };
                      setEditing({ ...editing, education: next });
                    }}
                    className={inputClass.replace("mt-1.5 ", "")}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        education: (editing.education || []).filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      })
                    }
                    className="rounded-xl border border-rose-100 px-3 text-xs font-bold text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 md:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-500">
                Areas of expertise
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    expertise: [...(editing.expertise || []), ""],
                  })
                }
                className="text-xs font-bold text-teal-700"
              >
                <Plus className="mr-1 inline h-3.5 w-3.5" /> Add expertise
              </button>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {(editing.expertise || []).map((item, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={item}
                    placeholder="Condition or treatment"
                    onChange={(event) => {
                      const next = [...(editing.expertise || [])];
                      next[index] = event.target.value;
                      setEditing({ ...editing, expertise: next });
                    }}
                    className={inputClass.replace("mt-1.5 ", "")}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        expertise: (editing.expertise || []).filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      })
                    }
                    className="rounded-xl border border-rose-100 px-3 text-xs font-bold text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={editing.is_active ?? true}
              onChange={(event) =>
                setEditing({ ...editing, is_active: event.target.checked })
              }
            />
            <span className="text-xs font-semibold">Visible on website</span>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={editing.is_featured ?? false}
              onChange={(event) =>
                setEditing({ ...editing, is_featured: event.target.checked })
              }
            />
            Featured doctor
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={editing.is_available ?? true}
              onChange={(event) =>
                setEditing({ ...editing, is_available: event.target.checked })
              }
            />
            Available for booking
          </label>
          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              {saving ? "Saving..." : "Save doctor"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="space-y-3">
        {doctors.map((doctor, index) => (
          <div
            key={doctor.id}
            className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <DoctorThumbnail
                key={`${doctor.id}-${doctor.photo_url || "no-photo"}`}
                doctor={doctor}
              />
              <div className="min-w-0">
                <p className="font-bold text-slate-900">
                  {formatDoctorName(doctor.name)}
                </p>
                <p className="text-xs text-slate-500">
                  {doctor.title} / {doctor.department}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {doctor.available_days} / {formatDoctorTime(doctor.start_time)}{" "}
                  – {formatDoctorTime(doctor.end_time)} / {doctor.slot_minutes}{" "}
                  min / {doctor.max_patients_per_slot} patient(s)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => move("doctors", doctors, index, -1)}
                className="rounded-lg border p-2"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => move("doctors", doctors, index, 1)}
                className="rounded-lg border p-2"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => {
                  setEditing(doctor);
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-700"
              >
                Edit
              </button>
              <a
                href={`/doctors/${
                  doctor.slug ||
                  doctor.name
                    .toLowerCase()
                    .replace(/^dr\.?\s+/, "")
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "")
                }`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700"
              >
                View public profile
              </a>
              <button
                onClick={() => toggle(doctor)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase ${doctor.is_active ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500"}`}
              >
                {doctor.is_active ? (
                  <Eye className="h-3 w-3" />
                ) : (
                  <EyeOff className="h-3 w-3" />
                )}
                {doctor.is_active ? "Shown" : "Hidden"}
              </button>
              <button
                onClick={() => remove("doctors", doctor.id, doctor.name)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function HeroSettings({
  settings,
  setSettings,
  save,
  upload,
  uploadWarning,
  setUploadWarning,
}: {
  settings: SiteSettings;
  setSettings: (value: SiteSettings) => void;
  save: (event: FormEvent<HTMLFormElement>) => void;
  upload: (file: File, folder: string) => Promise<string | null>;
  uploadWarning: string;
  setUploadWarning: (value: string) => void;
}) {
  return (
    <Card>
      <SectionTitle
        title="Hero & Stats"
        description="Update homepage content."
      />
      <a
        href="/hospital"
        target="_blank"
        rel="noreferrer"
        className="mb-4 inline-flex text-sm font-semibold text-teal-700 underline decoration-teal-300 underline-offset-4 hover:text-teal-900"
      >
        View live site
      </a>
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <TextInput
          label="Label"
          value={settings.hero_label}
          onChange={(value) => setSettings({ ...settings, hero_label: value })}
        />
        <TextInput
          label="Headline"
          value={settings.hero_headline}
          onChange={(value) =>
            setSettings({ ...settings, hero_headline: value })
          }
        />
        <TextArea
          label="Subtext"
          value={settings.hero_subtext}
          onChange={(value) =>
            setSettings({ ...settings, hero_subtext: value })
          }
        />
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500">
            Desktop photo
            <input
              type="file"
              accept="image/*"
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                setUploadWarning("");
                try {
                  setUploadWarning(await getImageSizeWarning(file, 2560, 1440));
                  const url = await upload(file, "hero");
                  if (url)
                    setSettings({ ...settings, hero_image_url: url });
                } catch (error) {
                  console.error("[Admin] Hero image upload failed:", error);
                  notify.error("Hero image upload failed.", {
                    description:
                      error instanceof Error ? error.message : String(error),
                  });
                }
              }}
            />
          </label>
          <p className="mt-1 text-[11px] text-slate-500">
            Recommended size: 2560×1440px (landscape, people on the right). Maximum file size: 4MB.
          </p>
          {uploadWarning && (
            <p role="status" className="mt-1 text-xs text-amber-700">
              {uploadWarning}
            </p>
          )}
          {settings.hero_image_url && (
            <div className="mt-3 flex items-start gap-3">
              <div className="relative h-32 w-full max-w-sm overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={optimizedLocalImage(settings.hero_image_url)}
                  alt="Desktop hero photo preview"
                  fill
                  quality={90}
                  sizes="(max-width: 640px) 100vw, 384px"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => setSettings({ ...settings, hero_image_url: "" })}
                className="shrink-0 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Remove
              </button>
            </div>
          )}
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500">
            Mobile photo (optional)
            <input
              type="file"
              accept="image/*"
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                setUploadWarning("");
                try {
                  setUploadWarning(await getImageSizeWarning(file, 1200, 1200));
                  const url = await upload(file, "hero");
                  if (url)
                    setSettings({
                      ...settings,
                      hero_mobile_image_url: url,
                    });
                } catch (error) {
                  console.error("[Admin] Mobile hero image upload failed:", error);
                  notify.error("Mobile photo upload failed.", {
                    description:
                      error instanceof Error ? error.message : String(error),
                  });
                }
              }}
            />
          </label>
          <p className="mt-1 text-[11px] text-slate-500">
            Recommended size: 1200×1200px (square, people centered). Leave empty to use the desktop photo with a mobile crop.
          </p>
          {settings.hero_mobile_image_url && (
            <div className="mt-3 flex items-start gap-3">
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={optimizedLocalImage(settings.hero_mobile_image_url)}
                  alt="Mobile hero photo preview"
                  fill
                  quality={90}
                  sizes="128px"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings({ ...settings, hero_mobile_image_url: "" })
                }
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Remove
              </button>
            </div>
          )}
        </div>
        {[1, 2, 3, 4].map((index) => (
          <div key={index} className="grid grid-cols-2 gap-3">
            <TextInput
              label={`Stat ${index} value`}
              value={
                settings[`stat_${index}_value` as keyof SiteSettings] as string
              }
              onChange={(value) =>
                setSettings({ ...settings, [`stat_${index}_value`]: value })
              }
            />
            <TextInput
              label={`Stat ${index} label`}
              value={
                settings[`stat_${index}_label` as keyof SiteSettings] as string
              }
              onChange={(value) =>
                setSettings({ ...settings, [`stat_${index}_label`]: value })
              }
            />
          </div>
        ))}
        <button
          type="submit"
          className="rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white md:col-span-2"
        >
          Save hero settings
        </button>
      </form>
    </Card>
  );
}

function Specialties({
  items,
  editing,
  setEditing,
  save,
  remove,
  move,
  upload,
  uploadWarning,
  setUploadWarning,
}: {
  items: Specialty[];
  editing: Partial<Specialty> | null;
  setEditing: (value: Partial<Specialty> | null) => void;
  save: (event: FormEvent<HTMLFormElement>) => void;
  remove: (table: "doctors" | "specialties", id: string, name: string) => void;
  move: (
    table: "doctors" | "specialties",
    items: { id: string; display_order: number }[],
    index: number,
    direction: -1 | 1,
  ) => void;
  upload: (file: File, folder: string) => Promise<string | null>;
  uploadWarning: string;
  setUploadWarning: (value: string) => void;
}) {
  return (
    <Card>
      <SectionTitle
        title="Specialties"
        description="These options appear in the public booking form."
        action={
          <button
            onClick={() => setEditing(emptySpecialty())}
            className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
          >
            Add specialty
          </button>
        }
      />
      {editing && (
        <form
          onSubmit={save}
          className="mb-5 grid gap-4 rounded-xl border border-teal-100 bg-teal-50/50 p-4 sm:grid-cols-2"
        >
          <TextInput
            label="Name"
            value={editing.name}
            onChange={(value) => setEditing({ ...editing, name: value })}
          />
          <TextInput
            label="Subtitle"
            value={editing.subtitle}
            onChange={(value) => setEditing({ ...editing, subtitle: value })}
          />
          <label className="block text-xs font-semibold text-slate-500">
            Icon
            <select
              value={editing.icon || ""}
              onChange={(event) =>
                setEditing({ ...editing, icon: event.target.value })
              }
              className={inputClass}
            >
              <option value="">Choose icon</option>
              {specialtyIconOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <TextInput
            label="Display order"
            type="number"
            value={editing.display_order}
            onChange={(value) =>
              setEditing({ ...editing, display_order: Number(value) })
            }
          />
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-500">
              Specialty photo
              <input
                type="file"
                accept="image/*"
                className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setUploadWarning("");
                  try {
                    setUploadWarning(
                      await getImageSizeWarning(file, 800, 600),
                    );
                    const url = await upload(file, "specialties");
                    if (url)
                      setEditing({ ...editing, image_url: url });
                  } catch (error) {
                    console.error("[Admin] Specialty image upload failed:", error);
                    notify.error("Specialty photo upload failed.", {
                      description:
                        error instanceof Error ? error.message : String(error),
                    });
                  }
                }}
              />
            </label>
            <p className="mt-1 text-[11px] text-slate-500">
              Recommended photo size: 800×600px. Maximum file size: 4MB.
            </p>
            {uploadWarning && (
              <p role="status" className="mt-1 text-xs text-amber-700">
                {uploadWarning}
              </p>
            )}

            {editing.image_url && (
              <div className="relative mt-3 h-32 w-56 overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={optimizedLocalImage(editing.image_url)}
                  alt="Specialty preview"
                  fill
                  quality={90}
                  className="object-cover"
                  sizes="224px"
                />
              </div>
            )}
          </div>
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              Save specialty
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
          >
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-teal-50">
              {item.image_url ? (
                <Image
                  src={optimizedLocalImage(item.image_url)}
                  alt={item.name}
                  fill
                  quality={90}
                  className="object-cover"
                  sizes="80px"
                />
              ) : (
                <Stethoscope className="absolute inset-0 m-auto h-4 w-4 text-teal-700" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-slate-900">{item.name}</p>
              <p className="text-xs text-slate-500">{item.subtitle}</p>
            </div>
            <button
              onClick={() => move("specialties", items, index, -1)}
              className="rounded-lg border p-2"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              onClick={() => move("specialties", items, index, 1)}
              className="rounded-lg border p-2"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
            <ActionButtons
              onEdit={() => setEditing(item)}
              onDelete={() => remove("specialties", item.id, item.name)}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

function Locations({
  items,
  editing,
  setEditing,
  save,
}: {
  items: Location[];
  editing: Partial<Location> | null;
  setEditing: (value: Partial<Location> | null) => void;
  save: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Card>
      <SectionTitle title="Locations" description="Manage public locations." />
      {editing && (
        <form
          onSubmit={save}
          className="mb-5 grid gap-4 rounded-xl border border-teal-100 bg-teal-50/50 p-4 sm:grid-cols-2"
        >
          <TextInput
            label="Name"
            value={editing.name}
            onChange={(value) => setEditing({ ...editing, name: value })}
          />
          <TextInput
            label="Address"
            value={editing.address}
            onChange={(value) => setEditing({ ...editing, address: value })}
          />
          <TextArea
            label="Hours"
            value={editing.hours}
            onChange={(value) => setEditing({ ...editing, hours: value })}
          />
          <TextInput
            label="Phone"
            value={editing.phone}
            onChange={(value) => setEditing({ ...editing, phone: value })}
          />
          <TextInput
            label="Email"
            value={editing.email}
            onChange={(value) => setEditing({ ...editing, email: value })}
          />
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              Save location
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-slate-900">{item.name}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-slate-500">
                  {item.address}
                </p>
                <p className="mt-2 whitespace-pre-line text-xs">{item.hours}</p>
                <p className="mt-2 text-xs font-semibold">{item.phone}</p>
                <p className="text-xs font-semibold">{item.email}</p>
              </div>
              <ActionButtons onEdit={() => setEditing(item)} />
            </div>
          </div>
        ))}
        <button
          onClick={() => setEditing(emptyLocation())}
          className="rounded-xl border border-dashed border-slate-300 p-5 text-left text-sm font-semibold text-teal-700"
        >
          <Plus className="mr-2 inline h-4 w-4" />
          Add location
        </button>
      </div>
    </Card>
  );
}

function SettingsSection({
  clinic,
  setClinic,
  save,
  about,
  setAbout,
  saveAbout,
  upload,
  uploadWarning,
  setUploadWarning,
  closedDates,
  add,
  remove,
}: {
  clinic: ClinicSettings;
  setClinic: (value: ClinicSettings) => void;
  save: (event: FormEvent<HTMLFormElement>) => void;
  about: AboutContent;
  setAbout: (value: AboutContent) => void;
  saveAbout: (event: FormEvent<HTMLFormElement>) => void;
  upload: (file: File, folder: string) => Promise<string | null>;
  uploadWarning: string;
  setUploadWarning: (value: string) => void;
  closedDates: { closed_date: string; reason: string | null }[];
  add: (event: FormEvent<HTMLFormElement>) => void;
  remove: (date: string) => void;
}) {
  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle
          title="Clinic settings"
          description="These details appear on the public website and control online booking."
        />
        <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
          <TextInput
            label="Clinic name"
            value={clinic.clinic_name}
            onChange={(value) => setClinic({ ...clinic, clinic_name: value })}
          />
          <TextInput
            label="Phone"
            value={clinic.phone}
            onChange={(value) => setClinic({ ...clinic, phone: value })}
          />
          <TextInput
            label="WhatsApp number"
            value={clinic.whatsapp_number}
            onChange={(value) =>
              setClinic({ ...clinic, whatsapp_number: value })
            }
          />
          <TextInput
            label="Email"
            value={clinic.email}
            onChange={(value) => setClinic({ ...clinic, email: value })}
          />
          <TextInput
            label="Address"
            value={clinic.address}
            onChange={(value) => setClinic({ ...clinic, address: value })}
          />
          <TextInput
            label="Opening hours"
            value={clinic.opening_hours}
            onChange={(value) => setClinic({ ...clinic, opening_hours: value })}
          />
          <TextInput
            label="Facebook URL"
            value={clinic.facebook_url}
            onChange={(value) => setClinic({ ...clinic, facebook_url: value })}
          />
          <TextInput
            label="Instagram URL"
            value={clinic.instagram_url}
            onChange={(value) => setClinic({ ...clinic, instagram_url: value })}
          />
          <TextInput
            label="TikTok URL"
            value={clinic.tiktok_url}
            onChange={(value) => setClinic({ ...clinic, tiktok_url: value })}
          />
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={clinic.booking_open}
              onChange={(event) =>
                setClinic({ ...clinic, booking_open: event.target.checked })
              }
            />
            Online booking is open
          </label>
          <button
            type="submit"
            className="rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white md:col-span-2"
          >
            Save clinic settings
          </button>
        </form>
      </Card>
      <Card>
        <SectionTitle
          title="About Us"
          description="Edit the public About Us section and its team photo."
        />
        <form onSubmit={saveAbout} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <TextInput
              label="Heading"
              value={about.heading}
              onChange={(value) => setAbout({ ...about, heading: value })}
            />
          </div>
          <div className="md:col-span-2">
            <TextArea
              label="Paragraph"
              value={about.paragraph}
              onChange={(value) => setAbout({ ...about, paragraph: value })}
            />
          </div>
          <TextArea
            label="Our Mission"
            value={about.mission}
            onChange={(value) => setAbout({ ...about, mission: value })}
          />
          <TextArea
            label="Our Vision"
            value={about.vision}
            onChange={(value) => setAbout({ ...about, vision: value })}
          />
          {about.why_items.slice(0, 6).map((item, index) => (
            <div
              key={`about-why-${index}`}
              className="grid gap-2 rounded-xl border border-slate-200 p-3"
            >
              <TextInput
                label={`Why choose item ${index + 1} title`}
                value={item.title}
                onChange={(value) => {
                  const why_items = [...about.why_items];
                  why_items[index] = { ...item, title: value };
                  setAbout({ ...about, why_items });
                }}
              />
              <TextInput
                label="Short text"
                value={item.description}
                onChange={(value) => {
                  const why_items = [...about.why_items];
                  why_items[index] = { ...item, description: value };
                  setAbout({ ...about, why_items });
                }}
              />
            </div>
          ))}
          <div className="md:col-span-2">
            <TextInput
              label="About photo URL"
              value={about.photo_url}
              onChange={(value) => setAbout({ ...about, photo_url: value })}
            />
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-teal-700">
              <Upload className="h-4 w-4" />
              Upload about photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) {
                    setUploadWarning("");
                    try {
                      setUploadWarning(
                        await getImageSizeWarning(file, 2000, 1300),
                      );
                      const url = await upload(file, "about");
                      if (url) setAbout({ ...about, photo_url: url });
                    } catch (error) {
                      console.error("[Admin] About photo upload failed:", error);
                      notify.error("About photo upload failed.", {
                        description:
                          error instanceof Error ? error.message : String(error),
                      });
                    }
                  }
                }}
              />
            </label>
            <p className="mt-1 text-[11px] text-slate-500">
              Recommended photo size: 2000×1300px. Maximum file size: 4MB.
            </p>
            {uploadWarning && (
              <p role="status" className="mt-1 text-xs text-amber-700">
                {uploadWarning}
              </p>
            )}
            {about.photo_url && (
              <div className="relative mt-3 h-40 w-full max-w-sm overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={optimizedLocalImage(about.photo_url)}
                  alt="About team preview"
                  fill
                  quality={90}
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 384px"
                />
              </div>
            )}
          </div>
          <button className="rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white md:col-span-2">
            Save About Us
          </button>
        </form>
      </Card>
      <Card>
        <SectionTitle
          title="Closed dates and holidays"
          description="Patients will not be able to choose these dates."
        />
        <form
          onSubmit={add}
          className="grid gap-3 sm:grid-cols-[180px_1fr_auto]"
        >
          <input
            name="closed_date"
            type="date"
            min={localDate()}
            className={inputClass.replace("mt-1.5 ", "")}
          />
          <input
            name="reason"
            placeholder="Holiday or reason"
            className={inputClass.replace("mt-1.5 ", "")}
          />
          <button className="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white">
            Add closed date
          </button>
        </form>
        <div className="mt-5 space-y-2">
          {closedDates.map((item) => (
            <div
              key={item.closed_date}
              className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm"
            >
              <span>
                <strong>{dateLabel(item.closed_date)}</strong>
                {item.reason && ` / ${item.reason}`}
              </span>
              <button
                onClick={() => remove(item.closed_date)}
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {closedDates.length === 0 && (
            <p className="text-sm text-slate-400">
              No closed dates configured.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
