// Date helpers.
//
// IMPORTANT IDEA: "wall-clock UTC"
// Appointment times are stored in the database as if the hospital's wall clock
// were UTC. So "10:30 at the hospital" is saved as 10:30 UTC, and we always
// display appointment dates using timeZone: "UTC". This avoids the classic bug
// where the server (UTC) and the browser (local time) show different hours.

import { HOSPITAL_TIMEZONE } from "./constants";

/** The current hospital time, expressed as a "wall-clock UTC" Date. */
export function getHospitalNow(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: HOSPITAL_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return new Date(
    `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:00.000Z`
  );
}

/** "2026-12-17" style string (what <input type="date"> uses). */
export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Midnight (00:00) of the same day, in wall-clock UTC. */
export function startOfDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/** Combine "2026-12-20" + "10:30" into one Date (wall-clock UTC). */
export function combineDateAndTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00.000Z`);
}

/** Parse "2026-12-20" safely. Returns null if it is not a real date. */
export function parseDateInput(value: string | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(date: Date, timeZone: string = "UTC"): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .toLowerCase();
}

export function formatWeekday(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" }).format(date);
}

/** "Today", "Tomorrow" or "20 Dec 2026" */
export function formatRelativeDay(date: Date, now: Date): string {
  const diffDays = Math.round(
    (startOfDay(date).getTime() - startOfDay(now).getTime()) / (24 * 60 * 60 * 1000)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  return formatDate(date);
}

export function getGreeting(now: Date): string {
  const hour = now.getUTCHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
