// Shared constants. Keeping them in ONE place means forms, validation and
// the database all agree on the same allowed values.

export const HOSPITAL_NAME = "CareSpring";
export const HOSPITAL_TAGLINE = "Hospital management";

// The hospital's local timezone. Used to decide what "today" means.
// Change this to your own timezone, e.g. "America/New_York".
export const HOSPITAL_TIMEZONE = "Asia/Kolkata";

// Currency used to display consultation fees.
export const CURRENCY = { locale: "en-IN", code: "INR" };

// Doctor photos may only come from these websites (see next.config.mjs).
export const ALLOWED_IMAGE_HOSTS = ["randomuser.me", "images.unsplash.com"];

export const GENDER_VALUES = ["MALE", "FEMALE", "OTHER"] as const;
export type GenderValue = (typeof GENDER_VALUES)[number];
export const GENDER_LABELS: Record<GenderValue, string> = {
  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",
};

export const BLOOD_GROUP_VALUES = [
  "A_POSITIVE",
  "A_NEGATIVE",
  "B_POSITIVE",
  "B_NEGATIVE",
  "AB_POSITIVE",
  "AB_NEGATIVE",
  "O_POSITIVE",
  "O_NEGATIVE",
] as const;
export type BloodGroupValue = (typeof BLOOD_GROUP_VALUES)[number];
export const BLOOD_GROUP_LABELS: Record<BloodGroupValue, string> = {
  A_POSITIVE: "A+",
  A_NEGATIVE: "A-",
  B_POSITIVE: "B+",
  B_NEGATIVE: "B-",
  AB_POSITIVE: "AB+",
  AB_NEGATIVE: "AB-",
  O_POSITIVE: "O+",
  O_NEGATIVE: "O-",
};

export const AVAILABILITY_VALUES = ["AVAILABLE", "ON_LEAVE"] as const;
export type AvailabilityValue = (typeof AVAILABILITY_VALUES)[number];
export const AVAILABILITY_LABELS: Record<AvailabilityValue, string> = {
  AVAILABLE: "Available",
  ON_LEAVE: "On leave",
};

export const STATUS_VALUES = ["SCHEDULED", "COMPLETED", "CANCELLED"] as const;
export type StatusValue = (typeof STATUS_VALUES)[number];
export const STATUS_LABELS: Record<StatusValue, string> = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const SPECIALIZATIONS = [
  "Cardiology",
  "Dermatology",
  "ENT",
  "General medicine",
  "Gynecology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Radiology",
] as const;

// Half-hour appointment slots from 09:00 to 16:30
function buildTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 9; hour < 17; hour++) {
    for (const minutes of ["00", "30"]) {
      slots.push(`${String(hour).padStart(2, "0")}:${minutes}`);
    }
  }
  return slots;
}
export const TIME_SLOTS = buildTimeSlots();
