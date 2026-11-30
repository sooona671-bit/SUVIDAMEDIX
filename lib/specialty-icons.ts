import type { LucideIcon } from "lucide-react";
import {
  Bone,
  Brain,
  HeartPulse,
  Microscope,
  Baby,
  Stethoscope,
  Syringe,
  Eye,
  Activity,
  Sparkles,
  Users,
} from "lucide-react";

export const specialtyIconOptions = [
  ["heart-pulse", "Heart & Pulse", HeartPulse],
  ["bone", "Bone", Bone],
  ["brain", "Brain", Brain],
  ["microscope", "Microscope", Microscope],
  ["baby", "Baby", Baby],
  ["stethoscope", "Stethoscope", Stethoscope],
  ["syringe", "Syringe", Syringe],
  ["eye", "Eye", Eye],
  ["activity", "Activity", Activity],
  ["users", "Family & Community", Users],
  ["sparkles", "Specialty Care", Sparkles],
] as const satisfies readonly (readonly [string, string, LucideIcon])[];

export function getSpecialtyIcon(name: string | null | undefined): LucideIcon {
  return (
    specialtyIconOptions.find(([value]) => value === name)?.[2] ?? Stethoscope
  );
}
