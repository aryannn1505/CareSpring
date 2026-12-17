"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleDatabaseError } from "@/lib/action-helpers";
import { doctorSchema, type DoctorFormValues } from "@/validations/doctor";
import type { ActionResult } from "@/types";

// An empty image field is saved as NULL in the database
function toDoctorData(values: DoctorFormValues) {
  return { ...values, imageUrl: values.imageUrl === "" ? null : values.imageUrl };
}

const duplicateMessages = { email: "A doctor with this email already exists" };

export async function createDoctor(values: DoctorFormValues): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();

  const parsed = doctorSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const doctor = await prisma.doctor.create({ data: toDoctorData(parsed.data) });
    revalidatePath("/doctors");
    revalidatePath("/");
    return { success: true, message: "Doctor added", data: { id: doctor.id } };
  } catch (error) {
    return handleDatabaseError(error, duplicateMessages);
  }
}

export async function updateDoctor(
  id: string,
  values: DoctorFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();

  const parsed = doctorSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.doctor.update({ where: { id }, data: toDoctorData(parsed.data) });
    revalidatePath("/doctors");
    revalidatePath(`/doctors/${id}`);
    revalidatePath("/appointments");
    revalidatePath("/");
    return { success: true, message: "Doctor details updated", data: { id } };
  } catch (error) {
    return handleDatabaseError(error, duplicateMessages);
  }
}

export async function deleteDoctor(id: string): Promise<ActionResult> {
  await requireAdmin();

  try {
    // The doctor's appointments are deleted too (onDelete: Cascade in the schema)
    await prisma.doctor.delete({ where: { id } });
    revalidatePath("/doctors");
    revalidatePath("/appointments");
    revalidatePath("/");
    return { success: true, message: "Doctor deleted" };
  } catch (error) {
    return handleDatabaseError(error);
  }
}
