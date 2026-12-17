import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, CalendarPlus, Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatTime, getHospitalNow } from "@/lib/dates";
import { formatCurrency, formatDoctorId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DoctorAvatar } from "@/components/shared/doctor-avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { AppointmentStatusBadge, AvailabilityBadge } from "@/components/shared/status-badges";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-ink">{value}</dd>
    </div>
  );
}

export default async function DoctorDetailPage({ params }: { params: { id: string } }) {
  const doctor = await prisma.doctor.findUnique({ where: { id: params.id } });
  if (!doctor) notFound();

  // Upcoming, still-scheduled appointments for this doctor
  const upcoming = await prisma.appointment.findMany({
    where: { doctorId: doctor.id, status: "SCHEDULED", appointmentDate: { gte: getHospitalNow() } },
    orderBy: { appointmentDate: "asc" },
    take: 10,
    include: { patient: { select: { id: true, fullName: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/doctors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        All doctors
      </Link>

      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <DoctorAvatar name={doctor.fullName} imageUrl={doctor.imageUrl} size={88} />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Dr. {doctor.fullName}</h1>
              <p className="font-semibold text-brand-700">{doctor.specialization}</p>
              <div className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
                <AvailabilityBadge availability={doctor.availability} />
                <span>{formatDoctorId(doctor.doctorNumber)}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="secondary">
              <Link href={`/doctors/${doctor.id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            {doctor.availability === "AVAILABLE" && (
              <Button asChild>
                <Link href={`/appointments/new?doctorId=${doctor.id}`}>
                  <CalendarPlus className="h-4 w-4" />
                  Book appointment
                </Link>
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Doctor information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Qualification" value={doctor.qualification} />
            <Detail label="Experience" value={`${doctor.experienceYears} years`} />
            <Detail label="Consultation fee" value={formatCurrency(doctor.consultationFee)} />
            <Detail label="Phone" value={doctor.phone} />
            <Detail label="Email" value={doctor.email} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming appointments</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Nothing scheduled" description="This doctor has no upcoming appointments." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((appointment) => (
                <li key={appointment.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
                  <div className="w-40 text-sm">
                    <p className="font-semibold">{formatDate(appointment.appointmentDate)}</p>
                    <p className="text-xs text-ink-muted">{formatTime(appointment.appointmentDate)}</p>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <Link href={`/patients/${appointment.patient.id}`} className="font-semibold hover:text-brand-700">
                      {appointment.patient.fullName}
                    </Link>
                    <p className="truncate text-xs text-ink-soft">{appointment.reason}</p>
                  </div>
                  <AppointmentStatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
