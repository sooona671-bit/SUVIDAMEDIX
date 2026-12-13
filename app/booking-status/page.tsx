import type { Metadata } from "next";
import { BookingStatus } from "@/components/BookingStatus";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Track Your Booking | Suvida Medix",
  description: "Check the latest status of your Suvida Medix Hospital appointment.",
};

export default function BookingStatusPage() {
  return <BookingStatus />;
}
