import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS, STATUS_VALUES, type StatusValue } from "@/lib/constants";
import { addDays, formatDate, formatTime, getHospitalNow, parseDateInput, toDateInputValue } from "@/lib/dates";
import { formatDoctorId, formatPatientId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusSelect } from "@/components/appointments/status-select";

export const metadata = { title: "Appointments" };

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: { date?: string; status?: string };
}) {
  // Read the filters from the URL: /appointments?date=2026-12-17&status=SCHEDULED
  const selectedDate = parseDateInput(searchParams.date);
  const selectedStatus = (STATUS_VALUES as readonly string[]).includes(searchParams.status ?? "")
    ? (searchParams.status as StatusValue)
    : undefined;

  const where: Prisma.AppointmentWhereInput = {};
  if (selectedDate) where.appointmentDate = { gte: selectedDate, lt: addDays(selectedDate, 1) };
  if (selectedStatus) where.status = selectedStatus;

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { appointmentDate: "desc" },
    take: 100,
    include: {
      patient: { select: { id: true, fullName: true, patientNumber: true } },
      doctor: { select: { id: true, fullName: true, specialization: true, doctorNumber: true } },
    },
  });

  const today = toDateInputValue(getHospitalNow());
  const hasFilters = Boolean(selectedDate || selectedStatus);

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Book visits and keep every appointment's status up to date."
        actions={
          <Button asChild>
            <Link href="/appointments/new">
              <CalendarPlus className="h-4 w-4" />
              Book appointment
            </Link>
          </Button>
        }
      />

      {/* Filters: a plain GET form, so the filter values live in the URL */}
      <Card className="mb-4 p-4">
        <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <label htmlFor="filter-date" className="text-xs font-semibold text-ink-soft">
              Date
            </label>
            <Input id="filter-date" type="date" name="date" defaultValue={selectedDate ? toDateInputValue(selectedDate) : ""} className="sm:w-44" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="filter-status" className="text-xs font-semibold text-ink-soft">
              Status
            </label>
            <Select id="filter-status" name="status" defaultValue={selectedStatus ?? ""} className="sm:w-44">
              <option value="">All statuses</option>
              {STATUS_VALUES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="secondary">
              Apply filters
            </Button>
            <Button asChild variant="ghost">
              <Link href={`/appointments?date=${today}`}>Today</Link>
            </Button>
            {hasFilters && (
              <Button asChild variant="ghost">
                <Link href="/appointments">Clear</Link>
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        {appointments.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title={hasFilters ? "No appointments match these filters" : "No appointments yet"}
            description={hasFilters ? "Try a different date or status." : "Book the first appointment for a registered patient."}
            action={
              <Button asChild>
                <Link href="/appointments/new">Book appointment</Link>
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Date and time</th>
                  <th className="px-3 py-3">Patient</th>
                  <th className="px-3 py-3">Doctor</th>
                  <th className="px-3 py-3">Reason</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appointment) => (
                  <tr key={appointment.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <p className="font-semibold">{formatDate(appointment.appointmentDate)}</p>
                      <p className="text-xs text-ink-muted">{formatTime(appointment.appointmentDate)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Link href={`/patients/${appointment.patient.id}`} className="font-semibold hover:text-brand-700">
                        {appointment.patient.fullName}
                      </Link>
                      <p className="text-xs text-ink-muted">{formatPatientId(appointment.patient.patientNumber)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Link href={`/doctors/${appointment.doctor.id}`} className="font-semibold hover:text-brand-700">
                        Dr. {appointment.doctor.fullName}
                      </Link>
                      <p className="text-xs text-ink-muted">
                        {appointment.doctor.specialization} · {formatDoctorId(appointment.doctor.doctorNumber)}
                      </p>
                    </td>
                    <td className="max-w-[240px] truncate px-3 py-3 text-ink-soft">{appointment.reason}</td>
                    <td className="px-5 py-3">
                      <StatusSelect appointmentId={appointment.id} status={appointment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
