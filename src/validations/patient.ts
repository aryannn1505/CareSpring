import { z } from "zod";
import { BLOOD_GROUP_VALUES, GENDER_VALUES } from "@/lib/constants";

// Allows digits, spaces, dashes and an optional leading +  (7 to 15 characters)
const phoneRegex = /^\+?[0-9][0-9\s-]{6,14}$/;
const phoneMessage = "Enter a valid phone number, for example +1 555 010 1234";

// This ONE schema is used twice:
//  1. In the browser (React Hook Form) to show errors instantly
//  2. On the server (Server Action) to make sure nobody sends bad data
export const patientSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the patient's full name").max(100, "Name is too long"),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date of birth")
    .refine((value) => new Date(`${value}T00:00:00.000Z`) <= new Date(), {
      message: "Date of birth can't be in the future",
    }),
  gender: z.enum(GENDER_VALUES, { errorMap: () => ({ message: "Select a gender" }) }),
  phone: z.string().trim().regex(phoneRegex, phoneMessage),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  address: z.string().trim().min(5, "Enter the full address").max(250, "Address is too long"),
  bloodGroup: z.enum(BLOOD_GROUP_VALUES, { errorMap: () => ({ message: "Select a blood group" }) }),
  emergencyContactName: z.string().trim().min(2, "Enter the emergency contact's name").max(100),
  emergencyContactPhone: z.string().trim().regex(phoneRegex, phoneMessage),
});

// TypeScript type created automatically from the schema
export type PatientFormValues = z.infer<typeof patientSchema>;
