import { z } from "zod";
import { STATUS_VALUES, TIME_SLOTS } from "@/lib/constants";

export const appointmentSchema = z.object({
  patientId: z.string().min(1, "Select a patient"),
  doctorId: z.string().min(1, "Select a doctor"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose an appointment date"),
  time: z.string().refine((value) => TIME_SLOTS.includes(value), "Choose a time slot"),
  reason: z.string().trim().min(3, "Briefly describe the reason for the visit").max(300, "Keep it under 300 characters"),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;

export const appointmentStatusSchema = z.enum(STATUS_VALUES);
