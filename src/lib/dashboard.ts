import { prisma } from "@/lib/prisma";
import { addDays, getHospitalNow, startOfDay, toDateInputValue } from "@/lib/dates";
import { STATUS_VALUES, type StatusValue } from "@/lib/constants";

// All dashboard numbers come from real database queries.
export async function getDashboardData() {
  const now = getHospitalNow();
  const todayStart = startOfDay(now);
  const tomorrowStart = addDays(todayStart, 1);
  const weekEnd = addDays(todayStart, 7);

  // Promise.all runs all queries at the same time instead of one after another
  const [
    patientCount,
    doctorCount,
    appointmentCount,
    todayCount,
    recentPatients,
    upcoming,
    statusGroups,
    weekAppointments,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.doctor.count(),
    prisma.appointment.count(),
    prisma.appointment.count({
      where: { appointmentDate: { gte: todayStart, lt: tomorrowStart }, status: { not: "CANCELLED" } },
    }),
    prisma.patient.findMany({ orderBy: { registeredAt: "desc" }, take: 5 }),
    prisma.appointment.findMany({
      where: { appointmentDate: { gte: now }, status: "SCHEDULED" },
      orderBy: { appointmentDate: "asc" },
      take: 6,
      include: {
        patient: { select: { id: true, fullName: true } },
        doctor: { select: { id: true, fullName: true, specialization: true } },
      },
    }),
    prisma.appointment.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.appointment.findMany({
      where: { appointmentDate: { gte: todayStart, lt: weekEnd }, status: { not: "CANCELLED" } },
      select: { appointmentDate: true },
    }),
  ]);

  // Turn the grouped result into { SCHEDULED: 10, COMPLETED: 5, CANCELLED: 1 }
  const statusCounts = Object.fromEntries(STATUS_VALUES.map((s) => [s, 0])) as Record<StatusValue, number>;
  for (const group of statusGroups) {
    statusCounts[group.status] = group._count._all;
  }

  // Count appointments for each of the next 7 days
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(todayStart, index);
    const key = toDateInputValue(day);
    const count = weekAppointments.filter((a) => toDateInputValue(a.appointmentDate) === key).length;
    return { date: day, count };
  });

  return {
    now,
    patientCount,
    doctorCount,
    appointmentCount,
    todayCount,
    recentPatients,
    upcoming,
    statusCounts,
    weekDays,
  };
}
