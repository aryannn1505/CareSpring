"use server";
// Server Actions are functions that run ONLY on the server, but can be called
// directly from React components. This is how the browser talks to the database.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleDatabaseError } from "@/lib/action-helpers";
import { patientSchema, type PatientFormValues } from "@/validations/patient";
import type { ActionResult } from "@/types";

// Convert the form's text values into what the database expects
function toPatientData(values: PatientFormValues) {
  return { ...values, dateOfBirth: new Date(`${values.dateOfBirth}T00:00:00.000Z`) };
}

const duplicateMessages = { email: "A patient with this email already exists" };

export async function createPatient(values: PatientFormValues): Promise<ActionResult<{ id: string }>> {
  await requireAdmin(); // 1. must be logged in

  const parsed = patientSchema.safeParse(values); // 2. validate on the server
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    // 3. save to PostgreSQL through Prisma
    const patient = await prisma.patient.create({ data: toPatientData(parsed.data) });

    // 4. tell Next.js these pages now show old data, so they reload fresh data
    revalidatePath("/patients");
    revalidatePath("/");

    return { success: true, message: "Patient registered", data: { id: patient.id } };
  } catch (error) {
    return handleDatabaseError(error, duplicateMessages);
  }
}

export async function updatePatient(
  id: string,
  values: PatientFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();

  const parsed = patientSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.patient.update({ where: { id }, data: toPatientData(parsed.data) });
    revalidatePath("/patients");
    revalidatePath(`/patients/${id}`);
    revalidatePath("/appointments");
    revalidatePath("/");
    return { success: true, message: "Patient details updated", data: { id } };
  } catch (error) {
    return handleDatabaseError(error, duplicateMessages);
  }
}

export async function deletePatient(id: string): Promise<ActionResult> {
  await requireAdmin();

  try {
    // The patient's appointments are deleted too (onDelete: Cascade in the schema)
    await prisma.patient.delete({ where: { id } });
    revalidatePath("/patients");
    revalidatePath("/appointments");
    revalidatePath("/");
    return { success: true, message: "Patient deleted" };
  } catch (error) {
    return handleDatabaseError(error);
  }
}
