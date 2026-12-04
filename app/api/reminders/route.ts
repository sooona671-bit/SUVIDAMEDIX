import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ReminderBooking = {
  id: string;
  booking_code: string | null;
  full_name: string;
  email: string;
  specialty: string;
  confirmed_date: string;
  confirmed_time: string | null;
  doctor_id: string | null;
};

function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const provided = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function kathmanduDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

function tomorrowInKathmandu() {
  const today = kathmanduDate(new Date());
  const next = new Date(`${today}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ] || character,
  );
}

function dateText(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Kathmandu",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00+05:45`));
}

function timeText(value: string | null) {
  if (!value) return "Please contact the clinic";
  const [hours, minutes] = value.slice(0, 5).split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET)
    return NextResponse.json(
      { ok: false, error: "CRON_SECRET is not configured" },
      { status: 503 },
    );
  if (!isAuthorized(request))
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const gmailUser = process.env.GMAIL_USER;
  const gmailPassword = process.env.GMAIL_APP_PASSWORD;
  if (!supabaseUrl || !serviceRoleKey || !gmailUser || !gmailPassword) {
    console.error(
      "[Email reminders] Supabase service role or Gmail configuration is missing",
    );
    return NextResponse.json(
      { ok: false, error: "Reminder service is not configured" },
      { status: 503 },
    );
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const tomorrow = tomorrowInKathmandu();
    const [{ data: bookingRows, error: bookingError }, { data: clinic, error: clinicError }] =
      await Promise.all([
        supabase
          .from("appointments")
          .select(
            "id,booking_code,full_name,email,specialty,confirmed_date,confirmed_time,doctor_id",
          )
          .eq("status", "confirmed")
          .eq("confirmed_date", tomorrow)
          .not("email", "is", null)
          .neq("email", "")
          .is("email_reminder_attempted_at", null),
        supabase
          .from("clinic_settings")
          .select("clinic_name,address,phone,appointment_phone,whatsapp_number,google_maps_link")
          .eq("id", 1)
          .maybeSingle(),
      ]);

    if (bookingError || clinicError) {
      console.error("[Email reminders] Could not load reminder data:", {
        bookingError,
        clinicError,
      });
      return NextResponse.json(
        { ok: false, error: "Could not load tomorrow's appointments" },
        { status: 500 },
      );
    }

    const bookings = (bookingRows || []) as ReminderBooking[];
    const doctorIds = Array.from(
      new Set(
        bookings
          .map((booking) => booking.doctor_id)
          .filter((doctorId): doctorId is string => Boolean(doctorId)),
      ),
    );
    const doctorResult = doctorIds.length
      ? await supabase.from("doctors").select("id,name").in("id", doctorIds)
      : { data: [], error: null };
    if (doctorResult.error) {
      console.error(
        "[Email reminders] Could not load doctor names:",
        doctorResult.error,
      );
      return NextResponse.json(
        { ok: false, error: "Could not load doctor details" },
        { status: 500 },
      );
    }
    const doctorNames = new Map(
      (doctorResult.data || []).map((doctor) => [doctor.id, doctor.name]),
    );
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPassword },
    });
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");
    const clinicName = clinic?.clinic_name || "Suvida Medix";
    const phone =
      clinic?.appointment_phone || clinic?.phone || "+977 974-3622500";
    const whatsapp = (clinic?.whatsapp_number || phone).replace(/\D/g, "");
    let sent = 0;
    let failed = 0;

    for (const booking of bookings) {
      const { data: claim, error: claimError } = await supabase
        .from("appointments")
        .update({ email_reminder_attempted_at: new Date().toISOString() })
        .eq("id", booking.id)
        .is("email_reminder_attempted_at", null)
        .select("id")
        .maybeSingle();

      if (claimError) {
        failed += 1;
        console.error(
          "[Email reminders] Could not claim reminder:",
          booking.booking_code,
          claimError,
        );
        continue;
      }
      if (!claim) continue;

      try {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email)) {
          failed += 1;
          console.error(
            "[Email reminders] Invalid patient email for booking:",
            booking.booking_code,
          );
          continue;
        }
        const code = booking.booking_code || "Pending";
        const statusUrl = `${siteUrl}/booking-status?code=${encodeURIComponent(code)}`;
        const mapsUrl =
          clinic?.google_maps_link ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic?.address || clinicName)}`;
        const doctor = booking.doctor_id
          ? doctorNames.get(booking.doctor_id) || "Clinic team"
          : "Clinic team";
        const address =
          clinic?.address || "Please contact the clinic for the address.";
        const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,sans-serif;color:#0b1220"><main style="max-width:560px;margin:auto;padding:28px;border-radius:20px;background:#fff"><p>Hello ${escapeHtml(booking.full_name)},</p><h1 style="font-size:24px">Appointment reminder for tomorrow</h1><p>This is a reminder of your appointment at ${escapeHtml(clinicName)}.</p><table style="width:100%;margin:20px 0;border-collapse:collapse"><tr><td style="padding:8px;color:#64748b">Booking ID</td><td style="padding:8px;text-align:right;font-size:20px;font-weight:bold">${escapeHtml(code)}</td></tr><tr><td style="padding:8px;color:#64748b">Specialty</td><td style="padding:8px;text-align:right">${escapeHtml(booking.specialty)}</td></tr><tr><td style="padding:8px;color:#64748b">Doctor</td><td style="padding:8px;text-align:right">${escapeHtml(doctor)}</td></tr><tr><td style="padding:8px;color:#64748b">Date</td><td style="padding:8px;text-align:right">${escapeHtml(dateText(booking.confirmed_date))}</td></tr><tr><td style="padding:8px;color:#64748b">Time</td><td style="padding:8px;text-align:right">${escapeHtml(timeText(booking.confirmed_time))}</td></tr></table><p><strong>Clinic address:</strong><br>${escapeHtml(address)}</p><p><a href="${escapeHtml(mapsUrl)}" style="display:inline-block;margin:8px 8px 0 0;padding:12px 18px;border-radius:999px;background:#0b1220;color:#fff;text-decoration:none">Open Google Maps</a><a href="${escapeHtml(statusUrl)}" style="display:inline-block;margin:8px 8px 0 0;padding:12px 18px;border-radius:999px;background:#0f9d8a;color:#fff;text-decoration:none">Check status</a></p><p style="margin-top:24px;color:#64748b;font-size:13px"><a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ""))}">${escapeHtml(phone)}</a> · <a href="https://wa.me/${escapeHtml(whatsapp)}">WhatsApp us</a></p></main></body></html>`;
        const text = `Hello ${booking.full_name},\n\nThis is a reminder of your appointment tomorrow at ${clinicName}.\nBooking ID: ${code}\nSpecialty: ${booking.specialty}\nDoctor: ${doctor}\nDate: ${dateText(booking.confirmed_date)}\nTime: ${timeText(booking.confirmed_time)}\nClinic address: ${address}\nGoogle Maps: ${mapsUrl}\nCheck status: ${statusUrl}\nClinic phone: ${phone}\nClinic WhatsApp: https://wa.me/${whatsapp}`;
        await transporter.sendMail({
          from: `${clinicName} <${gmailUser}>`,
          to: booking.email,
          subject: `Appointment reminder for tomorrow - ${code}`,
          html,
          text,
        });
        const { error: sentAtError } = await supabase
          .from("appointments")
          .update({ email_reminder_sent_at: new Date().toISOString() })
          .eq("id", booking.id);
        if (sentAtError) {
          failed += 1;
          console.error(
            "[Email reminders] Email sent, but sent timestamp could not be saved:",
            booking.booking_code,
            sentAtError,
          );
        } else {
          sent += 1;
        }
      } catch (sendError) {
        failed += 1;
        console.error(
          "[Email reminders] Could not send reminder:",
          booking.booking_code,
          sendError,
        );
      }
    }

    return NextResponse.json({ ok: failed === 0, date: tomorrow, sent, failed });
  } catch (error) {
    console.error("[Email reminders] Reminder run failed:", error);
    return NextResponse.json(
      { ok: false, error: "Reminder run failed" },
      { status: 500 },
    );
  }
}
