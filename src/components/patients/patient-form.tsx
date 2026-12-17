"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createPatient, updatePatient } from "@/actions/patient-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BLOOD_GROUP_LABELS, BLOOD_GROUP_VALUES, GENDER_LABELS, GENDER_VALUES } from "@/lib/constants";
import { applyFieldErrors } from "@/lib/form-helpers";
import { patientSchema, type PatientFormValues } from "@/validations/patient";

type PatientFormProps = {
  mode: "create" | "edit";
  patientId?: string;
  defaultValues?: Partial<PatientFormValues>;
};

export function PatientForm({ mode, patientId, defaultValues }: PatientFormProps) {
  const router = useRouter();

  // React Hook Form manages the input values + errors.
  // zodResolver connects it to our Zod schema, so the same rules run in the browser.
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues,
  });

  // Runs only when the browser-side validation passes
  async function onSubmit(values: PatientFormValues) {
    try {
      // Calling a Server Action looks like calling a normal function,
      // but it actually runs on the server and talks to PostgreSQL.
      const result =
        mode === "create" ? await createPatient(values) : await updatePatient(patientId!, values);

      if (!result.success) {
        applyFieldErrors(setError, result.fieldErrors); // show errors under the fields
        toast.error(result.error);
        return;
      }

      toast.success(result.message ?? "Saved");
      router.push(`/patients/${result.data?.id ?? patientId}`);
    } catch {
      toast.error("Couldn't reach the server. Check your connection and try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Personal details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="fullName" error={errors.fullName?.message} className="sm:col-span-2">
            <Input id="fullName" placeholder="Amelia Hart" aria-invalid={!!errors.fullName} {...register("fullName")} />
          </FormField>
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth?.message}>
            <Input id="dateOfBirth" type="date" aria-invalid={!!errors.dateOfBirth} {...register("dateOfBirth")} />
          </FormField>
          <FormField label="Gender" htmlFor="gender" error={errors.gender?.message}>
            <Select id="gender" aria-invalid={!!errors.gender} {...register("gender")}>
              <option value="">Select gender</option>
              {GENDER_VALUES.map((value) => (
                <option key={value} value={value}>
                  {GENDER_LABELS[value]}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Blood group" htmlFor="bloodGroup" error={errors.bloodGroup?.message}>
            <Select id="bloodGroup" aria-invalid={!!errors.bloodGroup} {...register("bloodGroup")}>
              <option value="">Select blood group</option>
              {BLOOD_GROUP_VALUES.map((value) => (
                <option key={value} value={value}>
                  {BLOOD_GROUP_LABELS[value]}
                </option>
              ))}
            </Select>
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField label="Phone number" htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" type="tel" placeholder="+1 555 010 1234" aria-invalid={!!errors.phone} {...register("phone")} />
          </FormField>
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" placeholder="name@example.com" aria-invalid={!!errors.email} {...register("email")} />
          </FormField>
          <FormField label="Address" htmlFor="address" error={errors.address?.message} className="sm:col-span-2">
            <Textarea id="address" rows={2} placeholder="Street, city, postal code" aria-invalid={!!errors.address} {...register("address")} />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Emergency contact</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField label="Contact name" htmlFor="emergencyContactName" error={errors.emergencyContactName?.message}>
            <Input id="emergencyContactName" aria-invalid={!!errors.emergencyContactName} {...register("emergencyContactName")} />
          </FormField>
          <FormField label="Contact phone" htmlFor="emergencyContactPhone" error={errors.emergencyContactPhone?.message}>
            <Input id="emergencyContactPhone" type="tel" aria-invalid={!!errors.emergencyContactPhone} {...register("emergencyContactPhone")} />
          </FormField>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="secondary">
          <Link href={mode === "edit" && patientId ? `/patients/${patientId}` : "/patients"}>Cancel</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "create" ? "Register patient" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
