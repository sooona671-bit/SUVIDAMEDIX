import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

type NotificationEvent =
  | "new_booking"
  | "confirmed"
  | "rescheduled"
  | "cancelled";
type Booking = {
  booking_code?: string | null;
  full_name: string;
  phone: string;
  email?: string | null;
  specialty: string;
  doctor_name?: string | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  confirmed_date?: string | null;
  confirmed_time?: string | null;
  cancel_reason?: string | null;
  notes?: string | null;
};
type Clinic = {
  clinic_name?: string | null;
  address?: string | null;
  phone?: string | null;
  appointment_phone?: string | null;
  whatsapp_number?: string | null;
  google_maps_link?: string | null;
};
type EmailContent = {
  subject: string;
  title: string;
  html: string;
  text: string;
};

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ] || character,
  );
}

function safeWebUrl(value: string | null | undefined, fallback: string) {
  if (!value) return fallback;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : fallback;
  } catch {
    return fallback;
  }
}

function dateText(value?: string | null) {
  if (!value) return "Not set";
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(parsed);
}

function timeText(value?: string | null) {
  if (!value) return "Not set";
  const [hours, minutes] = value.slice(0, 5).split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

function row(label: string, value: unknown) {
  return `<tr><td style="padding:8px 0;color:#64748b;font-size:14px;vertical-align:top">${escapeHtml(label)}</td><td style="padding:8px 0;color:#0b1220;font-size:14px;font-weight:600;text-align:right;vertical-align:top">${escapeHtml(value || "Not provided")}</td></tr>`;
}

function button(label: string, href: string) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:8px 8px 0 0;padding:12px 18px;border-radius:999px;background:#0b1220;color:#fff;text-decoration:none;font-size:13px;font-weight:bold">${escapeHtml(label)}</a>`;
}

function renderLayout(
  title: string,
  content: string,
  siteUrl: string,
  clinic: Clinic,
) {
  const phone = clinic.appointment_phone || clinic.phone || "+977 974-3622500";
  const whatsapp = (clinic.whatsapp_number || phone).replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${whatsapp}`;
  const clinicName = clinic.clinic_name || "Suvida Medix";
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0b1220"><div style="max-width:620px;margin:20px auto;padding:0 12px"><div style="overflow:hidden;border:1px solid #e2e8f0;border-radius:20px;background:#fff;box-shadow:0 12px 32px rgba(15,23,42,.08)"><div style="padding:24px 28px;border-bottom:1px solid #e2e8f0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="vertical-align:middle"><img src="${escapeHtml(siteUrl)}/images/logo.png" alt="Suvida Medix logo" width="48" height="48" style="display:block;object-fit:contain"></td><td style="padding-left:10px;vertical-align:middle;font-size:21px;font-weight:800;letter-spacing:-.7px"><span style="color:#0b1b33">SUVIDA</span><span style="color:#0f9d8a">MEDIX</span></td></tr></table><div style="height:3px;width:52px;margin-top:18px;border-radius:4px;background:#0f9d8a"></div></div><div style="padding:28px"><h1 style="margin:0 0 18px;color:#0b1220;font-size:24px;line-height:1.3">${escapeHtml(title)}</h1>${content}</div><div style="padding:18px 28px;background:#f8fafc;color:#64748b;font-size:12px;line-height:1.8"><strong style="color:#0b1220">${escapeHtml(clinicName)}</strong><br><a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ""))}" style="color:#0f766e;text-decoration:none">${escapeHtml(phone)}</a> &nbsp;·&nbsp; <a href="${escapeHtml(whatsappUrl)}" style="color:#0f766e;text-decoration:none">WhatsApp us</a></div></div></div></body></html>`;
}

function layout(title: string, content: string, siteUrl: string, clinic: Clinic) {
  return renderLayout(title, content, siteUrl, clinic).replaceAll(
    "/images/logo.png",
    "/images/logo-trimmed.png",
  );
}

function makePatientContent(
  event: NotificationEvent,
  booking: Booking,
  siteUrl: string,
  clinic: Clinic,
  code: string,
): EmailContent {
  const statusUrl = `${siteUrl}/booking-status?code=${encodeURIComponent(code)}`;
  const doctor = booking.doctor_name || "Clinic team";
  const date = booking.confirmed_date || booking.preferred_date;
  const time = booking.confirmed_time || booking.preferred_time;
  const greeting = `<p style="margin:0 0 14px">Hello ${escapeHtml(booking.full_name)},</p>`;
  const details = `<table role="presentation" style="width:100%;margin:20px 0;border-collapse:collapse">${row("Booking ID", code)}${row("Specialty", booking.specialty)}${row("Doctor", doctor)}${row("Date", dateText(date))}${row("Time", timeText(time))}</table>`;
  if (event === "confirmed") {
    const maps = safeWebUrl(
      clinic.google_maps_link,
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic.address || "Suvida Medix")}`,
    );
    return {
      subject: `Suvida Medix appointment confirmed - ${code}`,
      title: "Your appointment is confirmed",
      html: `${greeting}<p style="margin:0;color:#475569;line-height:1.7">Your appointment is confirmed. We look forward to seeing you.</p>${details}<p style="margin:16px 0;color:#475569;line-height:1.7"><strong>Clinic address:</strong><br>${escapeHtml(clinic.address || "Please contact the clinic for the address.")}</p>${button("Open Google Maps", maps)}${button("Check status", statusUrl)}`,
      text: `Hello ${booking.full_name},\n\nYour appointment is confirmed.\nBooking ID: ${code}\nDoctor: ${doctor}\nDate: ${dateText(date)}\nTime: ${timeText(time)}\nClinic address: ${clinic.address || "Please contact the clinic for the address."}\n\nGoogle Maps: ${maps}\nCheck status: ${statusUrl}`,
    };
  }
  if (event === "new_booking") {
    const maps = safeWebUrl(
      clinic.google_maps_link,
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic.address || "Suvida Medix")}`,
    );
    const address = clinic.address || "Please contact the clinic for the address.";
    const largeBookingId = `<div style="margin:22px 0;padding:18px;border:1px solid #dcefeb;border-radius:16px;background:#f0fdfa;text-align:center"><div style="color:#64748b;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Booking ID</div><div style="margin-top:7px;color:#0b1220;font-size:30px;font-weight:800;letter-spacing:1px">${escapeHtml(code)}</div></div>`;
    const requestDetails = `<table role="presentation" style="width:100%;margin:20px 0;border-collapse:collapse">${row("Specialty", booking.specialty)}${row("Doctor", doctor)}${row("Requested date", dateText(booking.preferred_date))}${row("Requested time", timeText(booking.preferred_time))}</table>`;
    const contactPhone = clinic.appointment_phone || clinic.phone || "+977 974-3622500";
    return {
      subject: `Suvida Medix booking received - ${code}`,
      title: "We received your appointment request",
      html: `${greeting}<p style="margin:0;color:#475569;line-height:1.7">Your appointment request has been received. Our team will contact you to confirm it.</p>${largeBookingId}${requestDetails}<p style="margin:16px 0;color:#475569;line-height:1.7"><strong>Clinic address:</strong><br>${escapeHtml(address)}</p>${button("Open Google Maps", maps)}${button("Check status", statusUrl)}`,
      text: `Hello ${booking.full_name},\n\nWe received your appointment request. Our team will contact you to confirm it.\n\nBooking ID: ${code}\nSpecialty: ${booking.specialty}\nDoctor: ${doctor}\nRequested date: ${dateText(booking.preferred_date)}\nRequested time: ${timeText(booking.preferred_time)}\nClinic address: ${address}\nGoogle Maps: ${maps}\nCheck status: ${statusUrl}\nClinic phone: ${contactPhone}\nClinic WhatsApp: https://wa.me/${(clinic.whatsapp_number || contactPhone).replace(/\D/g, "")}`,
    };
  }
  if (event === "rescheduled") {
    return {
      subject: `Suvida Medix appointment rescheduled - ${code}`,
      title: "Your appointment has been rescheduled",
      html: `${greeting}<p style="margin:0;color:#475569;line-height:1.7">Your new appointment time is:</p>${details}${button("Check status", statusUrl)}`,
      text: `Hello ${booking.full_name},\n\nYour appointment has been rescheduled.\nBooking ID: ${code}\nNew date: ${dateText(date)}\nNew time: ${timeText(time)}\n\nCheck status: ${statusUrl}`,
    };
  }
  if (event === "cancelled") {
    const bookingUrl = `${siteUrl}/hospital#booking`;
    return {
      subject: `Suvida Medix appointment cancelled - ${code}`,
      title: "Your appointment has been cancelled",
      html: `${greeting}<p style="margin:0;color:#475569;line-height:1.7">Your appointment has been cancelled.</p><table role="presentation" style="width:100%;margin:20px 0;border-collapse:collapse">${row("Booking ID", code)}${row("Reason", booking.cancel_reason || "Please contact the clinic for more information.")}</table>${button("Book again", bookingUrl)}`,
      text: `Hello ${booking.full_name},\n\nYour appointment has been cancelled.\nBooking ID: ${code}\nReason: ${booking.cancel_reason || "Please contact the clinic for more information."}\n\nBook again: ${bookingUrl}`,
    };
  }
  return {
    subject: `Suvida Medix booking received - ${code}`,
    title: "We received your appointment request",
    html: `${greeting}<p style="margin:0;color:#475569;line-height:1.7">We'll confirm soon.</p>${details}`,
    text: `Hello ${booking.full_name},\n\nWe received your appointment request. We'll confirm soon.\nBooking ID: ${code}\nRequested date: ${dateText(booking.preferred_date)}\nRequested time: ${timeText(booking.preferred_time)}\nSpecialty: ${booking.specialty}`,
  };
}

function makeAdminContent(
  booking: Booking,
  siteUrl: string,
  code: string,
) {
  const dashboardUrl = `${siteUrl}/admin`;
  const phoneHref = `tel:${(booking.phone || "").replace(/[^\d+]/g, "")}`;
  const details = `<table role="presentation" style="width:100%;margin:20px 0;border-collapse:collapse">${row("Booking ID", code)}${row("Patient", booking.full_name)}<tr><td style="padding:8px 0;color:#64748b;font-size:14px">Phone</td><td style="padding:8px 0;text-align:right"><a href="${escapeHtml(phoneHref)}" style="color:#0f766e;font-weight:bold">${escapeHtml(booking.phone)}</a></td></tr>${row("Email", booking.email || "Not provided")}${row("Specialty", booking.specialty)}${row("Doctor", booking.doctor_name || "Not selected")}${row("Date", dateText(booking.preferred_date))}${row("Time", timeText(booking.preferred_time))}${row("Notes", booking.notes || "None")}</table>`;
  return {
    subject: `New appointment request: ${code}`,
    title: "New appointment request",
    html: `<p style="margin:0;color:#475569;line-height:1.7">A new patient appointment request needs your attention.</p>${details}${button("Open dashboard", dashboardUrl)}`,
    text: `New appointment request: ${code}\n\nPatient: ${booking.full_name}\nPhone: ${booking.phone}\nCall patient: ${phoneHref}\nEmail: ${booking.email || "Not provided"}\nSpecialty: ${booking.specialty}\nDoctor: ${booking.doctor_name || "Not selected"}\nDate: ${dateText(booking.preferred_date)}\nTime: ${timeText(booking.preferred_time)}\nNotes: ${booking.notes || "None"}\n\nOpen dashboard: ${dashboardUrl}`,
  };
}

export async function POST(request: NextRequest) {
  let patientEmailSent = false;
  try {
    const payload = (await request.json()) as {
      event: NotificationEvent;
      booking: Booking;
      clinic?: Clinic;
    };
    const { event, booking } = payload;
    const clinic = payload.clinic || {};
    if (
      !["new_booking", "confirmed", "rescheduled", "cancelled"].includes(
        event,
      ) ||
      !booking?.full_name ||
      !booking.phone ||
      !booking.specialty ||
      (booking.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email))
    )
      return NextResponse.json(
        { ok: false, error: "Invalid notification payload" },
        { status: 400 },
      );

    const gmailUser = process.env.GMAIL_USER;
    const gmailPassword = process.env.GMAIL_APP_PASSWORD;
    if (!gmailUser || !gmailPassword) {
      console.error(
        "[Email] GMAIL_USER or GMAIL_APP_PASSWORD is not configured",
      );
      return NextResponse.json(
        { ok: false, error: "Email is not configured", patientEmailSent: false },
        { status: 503 },
      );
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPassword },
    });
    const code = booking.booking_code?.trim() || "Pending";
    const patientEmail = booking.email?.trim();
    if (patientEmail) {
      const patient = makePatientContent(event, booking, siteUrl, clinic, code);
      await transporter.sendMail({
        from: `Suvida Medix <${gmailUser}>`,
        to: patientEmail,
        subject: patient.subject,
        html: layout(patient.title, patient.html, siteUrl, clinic),
        text: patient.text,
      });
      patientEmailSent = true;
    }

    if (event === "new_booking") {
      const admin = makeAdminContent(booking, siteUrl, code);
      await transporter.sendMail({
        from: `Suvida Medix <${gmailUser}>`,
        to: gmailUser,
        subject: admin.subject,
        html: layout(admin.title, admin.html, siteUrl, clinic),
        text: admin.text,
      });
    }

    return NextResponse.json({ ok: true, patientEmailSent });
  } catch (error) {
    console.error("[Email] Notification failed:", error);
    return NextResponse.json(
      { ok: false, error: "Notification failed", patientEmailSent },
      { status: 500 },
    );
  }
}
