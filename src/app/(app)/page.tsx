import Link from "next/link";
import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Stethoscope,
  UserPlus,
  Users,
  UserRoundPlus,
} from "lucide-react";
import { getDashboardData } from "@/lib/dashboard";
import {
  formatDate,
  formatRelativeDay,
  formatTime,
  formatWeekday,
  getGreeting,
  toDateInputValue,
} from "@/lib/dates";
import { HOSPITAL_TIMEZONE, STATUS_LABELS, STATUS_VALUES } from "@/lib/constants";
import { formatPatientId, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { AppointmentStatusBadge } from "@/components/shared/status-badges";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { HospitalIllustration } from "@/components/shared/illustrations";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const statusColors = { SCHEDULED: "bg-sky-500", COMPLETED: "bg-emerald-500", CANCELLED: "bg-red-400" };

export default async function DashboardPage() {
  const data = await getDashboardData();
  const { now, upcoming, statusCounts, weekDays } = data;
  const totalStatus = STATUS_VALUES.reduce((sum, s) => sum + statusCounts[s], 0);
  const busiestDay = Math.max(1, ...weekDays.map((d) => d.count));
  const next = upcoming[0];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-brand-600 to-sky-700 text-white">
        <HospitalIllustration className="pointer-events-none absolute -bottom-6 -right-6 hidden w-72 opacity-30 md:block" />
        <div className="relative p-6 sm:p-8">
          <p className="text-sm font-semibold text-brand-100">{formatDate(now)}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{getGreeting(now)}</h1>
          <p className="mt-2 max-w-xl text-brand-50">
            {data.todayCount === 0
              ? "There are no appointments today."
              : `${data.todayCount} appointment${data.todayCount === 1 ? "" : "s"} today.`}
            {next &&
              ` Next up: ${formatRelativeDay(next.appointmentDate, now).toLowerCase()} at ${formatTime(next.appointmentDate)} with Dr. ${next.doctor.fullName}.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild className="bg-white text-brand-700 hover:bg-brand-50">
              <Link href="/patients/new">
                <UserPlus className="h-4 w-4" />
                Register patient
              </Link>
            </Button>
            <Button asChild className="bg-white/15 text-white shadow-none hover:bg-white/25">
              <Link href="/doctors/new">
                <UserRoundPlus className="h-4 w-4" />
                Add doctor
              </Link>
            </Button>
            <Button asChild className="bg-white/15 text-white shadow-none hover:bg-white/25">
              <Link href="/appointments/new">
                <CalendarPlus className="h-4 w-4" />
                Book appointment
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      {/* Statistic cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered patients" value={data.patientCount} hint="All time" icon={Users} tone="teal" />
        <StatCard label="Doctors" value={data.doctorCount} hint="On the medical staff" icon={Stethoscope} tone="blue" />
        <StatCard label="Appointments" value={data.appointmentCount} hint="All time, any status" icon={CalendarDays} tone="violet" />
        <StatCard label="Today's appointments" value={data.todayCount} hint="Excluding cancelled" icon={CalendarCheck} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Upcoming appointments */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming appointments</CardTitle>
              <Link href="/appointments" className="text-sm font-semibold text-brand-700 hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="pt-2">
              {upcoming.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No upcoming appointments"
                  description="Booked appointments that are still ahead will appear here."
                  action={
                    <Button asChild>
                      <Link href="/appointments/new">Book appointment</Link>
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {upcoming.map((appointment) => (
                    <li key={appointment.id} className="flex items-center gap-4 py-3">
                      <div className="w-24 shrink-0">
                        <p className="text-sm font-bold text-ink">{formatTime(appointment.appointmentDate)}</p>
                        <p className="text-xs text-ink-muted">{formatRelativeDay(appointment.appointmentDate, now)}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link href={`/patients/${appointment.patient.id}`} className="block truncate text-sm font-semibold hover:text-brand-700">
                          {appointment.patient.fullName}
                        </Link>
                        <p className="truncate text-xs text-ink-soft">
                          Dr. {appointment.doctor.fullName} · {appointment.doctor.specialization}
                        </p>
                      </div>
                      <AppointmentStatusBadge status={appointment.status} />
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Next 7 days chart */}
          <Card>
            <CardHeader>
              <CardTitle>Next 7 days</CardTitle>
              <p className="text-xs text-ink-muted">Appointments per day, excluding cancelled</p>
            </CardHeader>
            <CardContent>
              <div className="flex h-40 items-end gap-3">
                {weekDays.map((day, index) => (
                  <Link
                    key={day.date.toISOString()}
                    href={`/appointments?date=${toDateInputValue(day.date)}`}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                    aria-label={`${day.count} appointments on ${formatDate(day.date)}`}
                  >
                    <span className="text-xs font-semibold text-ink-soft">{day.count}</span>
                    <div
                      className={cn(
                        "w-full rounded-t-lg transition-colors",
                        index === 0 ? "bg-brand-600" : "bg-brand-200 group-hover:bg-brand-300"
                      )}
                      style={{ height: `${Math.max(6, (day.count / busiestDay) * 100)}px` }}
                    />
                    <span className={cn("text-xs", index === 0 ? "font-bold text-brand-700" : "text-ink-muted")}>
                      {index === 0 ? "Today" : formatWeekday(day.date)}
                    </span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Status overview */}
          <Card>
            <CardHeader>
              <CardTitle>Appointment status</CardTitle>
            </CardHeader>
            <CardContent>
              {totalStatus === 0 ? (
                <p className="text-sm text-ink-soft">No appointments yet.</p>
              ) : (
                <>
                  <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
                    {STATUS_VALUES.map((status) => (
                      <div
                        key={status}
                        className={statusColors[status]}
                        style={{ width: `${(statusCounts[status] / totalStatus) * 100}%` }}
                      />
                    ))}
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {STATUS_VALUES.map((status) => (
                      <li key={status} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-ink-soft">
                          <span className={cn("h-2.5 w-2.5 rounded-full", statusColors[status])} />
                          {STATUS_LABELS[status]}
                        </span>
                        <span className="font-bold">{statusCounts[status]}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>

          {/* Recent patients */}
          <Card>
            <CardHeader>
              <CardTitle>Recent registrations</CardTitle>
              <Link href="/patients" className="text-sm font-semibold text-brand-700 hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="pt-2">
              {data.recentPatients.length === 0 ? (
                <EmptyState icon={Users} title="No patients yet" description="Newly registered patients show up here." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recentPatients.map((patient) => (
                    <li key={patient.id}>
                      <Link href={`/patients/${patient.id}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                        <InitialsAvatar name={patient.fullName} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{patient.fullName}</p>
                          <p className="text-xs text-ink-muted">{formatPatientId(patient.patientNumber)}</p>
                        </div>
                        <p className="text-xs text-ink-muted">{formatDate(patient.registeredAt, HOSPITAL_TIMEZONE)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
