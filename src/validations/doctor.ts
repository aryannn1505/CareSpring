import { z } from "zod";
import { ALLOWED_IMAGE_HOSTS, AVAILABILITY_VALUES, SPECIALIZATIONS } from "@/lib/constants";

const phoneRegex = /^\+?[0-9][0-9\s-]{6,14}$/;

function isAllowedImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

export const doctorSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the doctor's full name").max(100, "Name is too long"),
  specialization: z.enum(SPECIALIZATIONS, { errorMap: () => ({ message: "Select a specialization" }) }),
  qualification: z.string().trim().min(2, "Enter the qualification, for example MBBS, MD").max(100),
  experienceYears: z
    .number({ invalid_type_error: "Enter the years of experience" })
    .int("Use whole years")
    .min(0, "Experience can't be negative")
    .max(60, "Enter a value up to 60"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number, for example +1 555 010 1234"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  consultationFee: z
    .number({ invalid_type_error: "Enter the consultation fee" })
    .int("Use a whole number")
    .min(0, "Fee can't be negative")
    .max(1000000, "Fee is too high"),
  availability: z.enum(AVAILABILITY_VALUES, { errorMap: () => ({ message: "Select availability" }) }),
  // Optional: empty string means "no picture"
  imageUrl: z
    .string()
    .trim()
    .refine((value) => value === "" || isAllowedImageUrl(value), {
      message: `Use an https link from ${ALLOWED_IMAGE_HOSTS.join(" or ")}, or leave this empty`,
    }),
});

export type DoctorFormValues = z.infer<typeof doctorSchema>;
