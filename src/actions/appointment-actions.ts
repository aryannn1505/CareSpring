"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleDatabaseError } from "@/lib/action-helpers";
import { combineDateAndTime, getHospitalNow } from "@/lib/dates";
import {
  appointmentSchema,
  appointmentStatusSchema,
  type AppointmentFormValues,
} from "@/validations/appointment";
import type { StatusValue } from "@/lib/constants";
import type { ActionResult } from "@/types";

/**
 * Is this doctor already busy at this exact time?
 * Cancelled appointments don't block the slot.
 * excludeId lets us ignore the appointment we are currently editing.
 */
async function doctorIsBusy(doctorId: string, when: Date, excludeId?: string) {
  const clash = await prisma.appointment.findFirst({
    where: {
      doctorId,
      appointmentDate: when,
      status: { not: "CANCELLED" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
  return clash !== null;
}

export async function createAppointment(
  values: AppointmentFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();

  const parsed = appointmentSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const { patientId, doctorId, date, time, reason } = parsed.data;
  const when = combineDateAndTime(date, time);

  // Don't allow booking in the past
  if (when < getHospitalNow()) {
    return {
      success: false,
      error: "That time has already passed.",
      fieldErrors: { time: ["Choose a time that hasn't passed yet"] },
    };
  }

  try {
    const [patient, doctor] = await Promise.all([
      prisma.patient.findUnique({ where: { id: patientId }, select: { id: true } }),
      prisma.doctor.findUnique({ where: { id: doctorId }, select: { fullName: true, availability: true } }),
    ]);
    if (!patient) {
      return { success: false, error: "Patient not found.", fieldErrors: { patientId: ["Select a registered patient"] } };
    }
    if (!doctor || doctor.availability !== "AVAILABLE") {
      return { success: false, error: "Doctor is not available.", fieldErrors: { doctorId: ["Select an available doctor"] } };
    }

    // Prevent double booking
    if (await doctorIsBusy(doctorId, when)) {
      const message = `Dr. ${doctor.fullName} already has an appointment at this time`;
      return { success: false, error: message, fieldErrors: { time: [message] } };
    }

    const appointment = await prisma.appointment.create({
      data: { patientId, doctorId, appointmentDate: when, reason },
    });

    revalidatePath("/appointments");
    revalidatePath("/");
    revalidatePath(`/patients/${patientId}`);
    revalidatePath(`/doctors/${doctorId}`);
    return { success: true, message: "Appointment booked", data: { id: appointment.id } };
  } catch (error) {
    return handleDatabaseError(error);
  }
}

export async function updateAppointmentStatus(id: string, status: StatusValue): Promise<ActionResult> {
  await requireAdmin();

  const parsedStatus = appointmentStatusSchema.safeParse(status);
  if (!parsedStatus.success) {
    return { success: false, error: "Invalid status." };
  }

  try {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      return { success: false, error: "That appointment no longer exists. Refresh the page." };
    }

    // Re-opening a cancelled appointment could clash with a newer booking
    if (parsedStatus.data !== "CANCELLED") {
      if (await doctorIsBusy(appointment.doctorId, appointment.appointmentDate, id)) {
        return { success: false, error: "The doctor has another appointment at this time." };
      }
    }

    await prisma.appointment.update({ where: { id }, data: { status: parsedStatus.data } });
    revalidatePath("/appointments");
    revalidatePath("/");
    revalidatePath(`/patients/${appointment.patientId}`);
    revalidatePath(`/doctors/${appointment.doctorId}`);
    return { success: true, message: "Appointment status updated" };
  } catch (error) {
    return handleDatabaseError(error);
  }
}
