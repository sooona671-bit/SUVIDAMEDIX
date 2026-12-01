export type RecentBooking = {
  code: string;
  phone: string;
  name: string;
  date: string;
  time: string;
  doctor: string;
};

const storageKey = "suvida-recent-bookings";

export function readRecentBookings(): RecentBooking[] {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(storageKey) || "[]",
    );
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentBooking =>
        typeof item === "object" &&
        item !== null &&
        typeof item.code === "string" &&
        typeof item.phone === "string" &&
        typeof item.name === "string" &&
        typeof item.date === "string" &&
        typeof item.time === "string" &&
        typeof item.doctor === "string",
    );
  } catch (storageError) {
    console.error("[Booking] Could not read recent booking storage:", storageError);
    return [];
  }
}

export function saveRecentBooking(booking: RecentBooking): RecentBooking[] {
  const bookings = readRecentBookings().filter(
    (item) => item.code.toUpperCase() !== booking.code.toUpperCase(),
  );
  const updated = [booking, ...bookings].slice(0, 5);
  window.localStorage.setItem(storageKey, JSON.stringify(updated));
  return updated;
}

export function normalizeBookingPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("977")) digits = digits.slice(3);
  return digits;
}
