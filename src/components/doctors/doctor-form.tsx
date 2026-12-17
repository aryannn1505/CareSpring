"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createDoctor, updateDoctor } from "@/actions/doctor-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { AVAILABILITY_LABELS, AVAILABILITY_VALUES, SPECIALIZATIONS } from "@/lib/constants";
import { applyFieldErrors } from "@/lib/form-helpers";
import { doctorSchema, type DoctorFormValues } from "@/validations/doctor";

type DoctorFormProps = {
  mode: "create" | "edit";
  doctorId?: string;
  defaultValues?: Partial<DoctorFormValues>;
};

export function DoctorForm({ mode, doctorId, defaultValues }: DoctorFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: { availability: "AVAILABLE", imageUrl: "", ...defaultValues },
  });

  async function onSubmit(values: DoctorFormValues) {
    try {
      const result = mode === "create" ? await createDoctor(values) : await updateDoctor(doctorId!, values);

      if (!result.success) {
        applyFieldErrors(setError, result.fieldErrors);
        toast.error(result.error);
        return;
      }

      toast.success(result.message ?? "Saved");
      router.push(`/doctors/${result.data?.id ?? doctorId}`);
    } catch {
      toast.error("Couldn't reach the server. Check your connection and try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Professional details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="fullName" error={errors.fullName?.message} hint="Enter the name without 'Dr.'">
            <Input id="fullName" placeholder="Priya Raman" aria-invalid={!!errors.fullName} {...register("fullName")} />
          </FormField>
          <FormField label="Specialization" htmlFor="specialization" error={errors.specialization?.message}>
            <Select id="specialization" aria-invalid={!!errors.specialization} {...register("specialization")}>
              <option value="">Select specialization</option>
              {SPECIALIZATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Qualification" htmlFor="qualification" error={errors.qualification?.message}>
            <Input id="qualification" placeholder="MBBS, MD (Cardiology)" aria-invalid={!!errors.qualification} {...register("qualification")} />
          </FormField>
          <FormField label="Experience (years)" htmlFor="experienceYears" error={errors.experienceYears?.message}>
            {/* valueAsNumber makes React Hook Form give us a number instead of text */}
            <Input id="experienceYears" type="number" min={0} aria-invalid={!!errors.experienceYears} {...register("experienceYears", { valueAsNumber: true })} />
          </FormField>
          <FormField label="Consultation fee" htmlFor="consultationFee" error={errors.consultationFee?.message}>
            <Input id="consultationFee" type="number" min={0} aria-invalid={!!errors.consultationFee} {...register("consultationFee", { valueAsNumber: true })} />
          </FormField>
          <FormField label="Availability" htmlFor="availability" error={errors.availability?.message}>
            <Select id="availability" aria-invalid={!!errors.availability} {...register("availability")}>
              {AVAILABILITY_VALUES.map((value) => (
                <option key={value} value={value}>
                  {AVAILABILITY_LABELS[value]}
                </option>
              ))}
            </Select>
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact and profile picture</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField label="Phone number" htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" type="tel" aria-invalid={!!errors.phone} {...register("phone")} />
          </FormField>
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" aria-invalid={!!errors.email} {...register("email")} />
          </FormField>
          <FormField
            label="Profile picture link (optional)"
            htmlFor="imageUrl"
            error={errors.imageUrl?.message}
            hint="Paste an https link from randomuser.me or images.unsplash.com. Leave empty to show initials."
            className="sm:col-span-2"
          >
            <Input id="imageUrl" placeholder="https://randomuser.me/api/portraits/women/44.jpg" aria-invalid={!!errors.imageUrl} {...register("imageUrl")} />
          </FormField>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="secondary">
          <Link href={mode === "edit" && doctorId ? `/doctors/${doctorId}` : "/doctors"}>Cancel</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "create" ? "Add doctor" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
