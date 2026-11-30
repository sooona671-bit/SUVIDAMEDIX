import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

type NotificationEvent =
  "new_booking" | "confirmed" | "rescheduled" | "cancelled";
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
  admin_notes?: string | null;
};
type Clinic = { clinic_name?: string | null; address?: string | null };

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ] || character,
  );
}
function dateText(value?: string | null) {
  return value
    ? new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Not set";
}
function timeText(value?: string | null) {
  return value ? value.slice(0, 5) : "Not set";
}
function layout(title: string, content: string, siteUrl: string) {
  return `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a"><div style="max-width:620px;margin:24px auto;background:#fff;border-radius:16px;overflow:hidden"><div style="padding:24px 28px;border-bottom:1px solid #e2e8f0"><img src="${escapeHtml(siteUrl)}/images/logo.png" alt="Suvida Medix logo" style="height:48px;width:auto;object-fit:contain"><div style="height:4px;width:56px;background:#14b8a6;margin-top:16px;border-radius:4px"></div></div><div style="padding:28px"><h1 style="font-size:24px;margin:0 0 16px;color:#0f172a">${escapeHtml(title)}</h1>${content}</div><div style="padding:18px 28px;background:#f8fafc;color:#64748b;font-size:12px">Suvida Medix Multi-Specialty Clinic</div></div></body></html>`;
}
function row(label: string, value: unknown) {
  return `<p style="margin:8px 0"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value || "Not provided")}</p>`;
}

export async function POST(request: NextRequest) {
  try {
    const { event, booking, clinic } = (await request.json()) as {
      event: NotificationEvent;
      booking: Booking;
      clinic?: Clinic;
    };
    if (
      !["new_booking", "confirmed", "rescheduled", "cancelled"].includes(
        event,
      ) ||
      !booking?.full_name
    )
      return NextResponse.json(
        { error: "Invalid notification payload" },
        { status: 400 },
      );
    const gmailUser = process.env.GMAIL_USER;
    const gmailPassword = process.env.GMAIL_APP_PASSWORD;
    if (!gmailUser || !gmailPassword) {
      console.error(
        "[Email] GMAIL_USER or GMAIL_APP_PASSWORD is not configured",
      );
      return NextResponse.json(
        { ok: false, error: "Email is not configured" },
        { status: 500 },
      );
    }
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPassword },
    });
    const code = booking.booking_code || "Pending";
    const doctor = booking.doctor_name || "Clinic team";
    const date = booking.confirmed_date || booking.preferred_date;
    const time = booking.confirmed_time || booking.preferred_time;
    const dashboardUrl = `${siteUrl.replace(/\/$/, "")}/admin`;
    let title = "New appointment request";
    let patientSubject = `Suvida Medix booking received - ${code}`;
    let patientContent = `<p>Namaste ${escapeHtml(booking.full_name)},</p><p>We received your appointment request. The clinic will confirm it shortly.</p>${row("Booking ID", code)}${row("Specialty", booking.specialty)}${row("Requested date", dateText(booking.preferred_date))}${row("Requested time", timeText(booking.preferred_time))}<p style="margin-top:24px">Thank you,<br>Suvida Medix</p>`;
    if (event === "confirmed") {
      title = "Appointment confirmed";
      patientSubject = `Suvida Medix appointment confirmed - ${code}`;
      const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic?.address || "Suvida Medix")}`;
      patientContent = `<p>Namaste ${escapeHtml(booking.full_name)},</p><p>Your appointment at Suvida Medix is confirmed.</p>${row("Doctor", doctor)}${row("Date", dateText(date))}${row("Time", timeText(time))}${row("Booking ID", code)}${row("Clinic address", clinic?.address || "Please contact the clinic")}<p><a href="${maps}" style="color:#0f766e;font-weight:bold">Open clinic location in Google Maps</a></p><p>We look forward to seeing you.<br>Suvida Medix</p>`;
    }
    if (event === "rescheduled") {
      title = "Appointment rescheduled";
      patientSubject = `Suvida Medix appointment rescheduled - ${code}`;
      patientContent = `<p>Namaste ${escapeHtml(booking.full_name)},</p><p>Your Suvida Medix appointment has been rescheduled.</p>${row("Doctor", doctor)}${row("New date", dateText(date))}${row("New time", timeText(time))}${row("Booking ID", code)}<p>Please contact us if you need any help.</p>`;
    }
    if (event === "cancelled") {
      title = "Appointment cancelled";
      patientSubject = `Suvida Medix appointment cancelled - ${code}`;
      patientContent = `<p>Namaste ${escapeHtml(booking.full_name)},</p><p>Your Suvida Medix appointment has been cancelled.</p>${row("Booking ID", code)}${row("Reason", booking.cancel_reason || "Please contact the clinic for more information")}<p>Please contact us if you would like to request another visit.</p>`;
    }
    const adminContent = `<p>A new booking or appointment update needs your attention.</p>${row("Booking ID", code)}${row("Patient", booking.full_name)}${row("Phone", booking.phone)}${row("Email", booking.email || "Not provided")}${row("Specialty", booking.specialty)}${row("Doctor", doctor)}${row("Date", dateText(date))}${row("Time", timeText(time))}${row("Patient notes", booking.notes || "None")}<p style="margin-top:24px"><a href="${dashboardUrl}" style="display:inline-block;background:#0f172a;color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px">Open admin dashboard</a></p>`;
    if (event === "new_booking")
      await transporter.sendMail({
        from: `Suvida Medix <${gmailUser}>`,
        to: gmailUser,
        subject: `New booking ${code} from ${booking.full_name}`,
        html: layout(title, adminContent, siteUrl),
      });
    if (booking.email && event !== "new_booking")
      await transporter.sendMail({
        from: `Suvida Medix <${gmailUser}>`,
        to: booking.email,
        subject: patientSubject,
        html: layout(title, patientContent, siteUrl),
      });
    if (booking.email && event === "new_booking")
      await transporter.sendMail({
        from: `Suvida Medix <${gmailUser}>`,
        to: booking.email,
        subject: patientSubject,
        html: layout("Request received", patientContent, siteUrl),
      });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Email] Notification failed:", error);
    return NextResponse.json(
      { ok: false, error: "Notification failed" },
      { status: 500 },
    );
  }
}
