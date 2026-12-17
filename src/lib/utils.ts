import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { CURRENCY } from "./constants";

/** Combine Tailwind class names safely (later classes win over earlier ones). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 12 -> "PAT-0012" */
export function formatPatientId(patientNumber: number): string {
  return `PAT-${String(patientNumber).padStart(4, "0")}`;
}

/** 3 -> "DOC-0003" */
export function formatDoctorId(doctorNumber: number): string {
  return `DOC-${String(doctorNumber).padStart(4, "0")}`;
}

/** "Priya Raman" -> "PR" */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function calculateAge(dateOfBirth: Date, now: Date = new Date()): number {
  let age = now.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dateOfBirth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dateOfBirth.getUTCDate())) {
    age--;
  }
  return age;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * If the search text looks like an ID ("PAT-0012", "pat12" or just "12"),
 * return the number so we can search by it. Otherwise return null.
 */
export function parseIdSearch(term: string, prefix: "PAT" | "DOC"): number | null {
  const match = term.trim().match(new RegExp(`^(?:${prefix}-?)?(\\d{1,9})$`, "i"));
  return match ? parseInt(match[1], 10) : null;
}
