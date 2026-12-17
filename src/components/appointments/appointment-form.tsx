"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createAppointment } from "@/actions/appointment-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TIME_SLOTS } from "@/lib/constants";
import { formatTime } from "@/lib/dates";
import { applyFieldErrors } from "@/lib/form-helpers";
import { appointmentSchema, type AppointmentFormValues } from "@/validations/appointment";

type Option = { id: string; label: string };

export function AppointmentForm({
  patients,
  doctors,
  minDate,
  defaultValues,
}: {
  patients: Option[];
  doctors: Option[];
  minDate: string; // earliest date that can be chosen (today)
  defaultValues?: Partial<AppointmentFormValues>;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { patientId: "", doctorId: "", date: minDate, time: "", reason: "", ...defaultValues },
  });

  async function onSubmit(values: AppointmentFormValues) {
    try {
      const result = await createAppointment(values);
      if (!result.success) {
        applyFieldErrors(setError, result.fieldErrors);
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Appointment booked");
      router.push("/appointments");
    } catch {
      toast.error("Couldn't reach the server. Check your connection and try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField label="Patient" htmlFor="patientId" error={errors.patientId?.message}>
            <Select id="patientId" aria-invalid={!!errors.patientId} {...register("patientId")}>
              <option value="">Select a registered patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Doctor" htmlFor="doctorId" error={errors.doctorId?.message} hint="Only doctors marked as available are listed.">
            <Select id="doctorId" aria-invalid={!!errors.doctorId} {...register("doctorId")}>
              <option value="">Select an available doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Date" htmlFor="date" error={errors.date?.message}>
            <Input id="date" type="date" min={minDate} aria-invalid={!!errors.date} {...register("date")} />
          </FormField>
          <FormField label="Time" htmlFor="time" error={errors.time?.message}>
            <Select id="time" aria-invalid={!!errors.time} {...register("time")}>
              <option value="">Select a time slot</option>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {formatTime(new Date(`1970-01-01T${slot}:00.000Z`))}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Reason for visit" htmlFor="reason" error={errors.reason?.message} className="sm:col-span-2">
            <Textarea id="reason" rows={3} placeholder="For example: follow-up after blood test" aria-invalid={!!errors.reason} {...register("reason")} />
          </FormField>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-end gap-3">
        <Button asChild variant="secondary">
          <Link href="/appointments">Cancel</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Book appointment
        </Button>
      </div>
    </form>
  );
}
