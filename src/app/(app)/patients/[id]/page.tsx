import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus, CalendarDays, Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BLOOD_GROUP_LABELS, GENDER_LABELS, HOSPITAL_TIMEZONE } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/dates";
import { calculateAge, formatPatientId } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { AppointmentStatusBadge } from "@/components/shared/status-badges";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-ink">{value}</dd>
    </div>
  );
}

export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const patient = await prisma.patient.findUnique({
    where: { id: params.id },
    include: {
      appointments: {
        orderBy: { appointmentDate: "desc" },
        take: 20,
        include: { doctor: { select: { id: true, fullName: true, specialization: true } } },
      },
    },
  });
  if (!patient) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/patients" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        All patients
      </Link>

      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <InitialsAvatar name={patient.fullName} className="h-16 w-16 text-xl" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{patient.fullName}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                <span>{formatPatientId(patient.patientNumber)}</span>
                <Badge tone="brand">{BLOOD_GROUP_LABELS[patient.bloodGroup]}</Badge>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="secondary">
              <Link href={`/patients/${patient.id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/appointments/new?patientId=${patient.id}`}>
                <CalendarPlus className="h-4 w-4" />
                Book appointment
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Patient information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Age" value={`${calculateAge(patient.dateOfBirth)} years`} />
              <Detail label="Gender" value={GENDER_LABELS[patient.gender]} />
              <Detail label="Date of birth" value={formatDate(patient.dateOfBirth)} />
              <Detail label="Registered" value={formatDate(patient.registeredAt, HOSPITAL_TIMEZONE)} />
              <Detail label="Phone" value={patient.phone} />
              <Detail label="Email" value={patient.email} />
              <div className="col-span-2">
                <Detail label="Address" value={patient.address} />
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emergency contact</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Name" value={patient.emergencyContactName} />
              <Detail label="Phone" value={patient.emergencyContactPhone} />
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appointment history</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          {patient.appointments.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No appointments yet" description="Appointments booked for this patient will be listed here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {patient.appointments.map((appointment) => (
                <li key={appointment.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
                  <div className="w-40 text-sm">
                    <p className="font-semibold">{formatDate(appointment.appointmentDate)}</p>
                    <p className="text-xs text-ink-muted">{formatTime(appointment.appointmentDate)}</p>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <Link href={`/doctors/${appointment.doctor.id}`} className="font-semibold hover:text-brand-700">
                      Dr. {appointment.doctor.fullName}
                    </Link>
                    <p className="truncate text-xs text-ink-soft">
                      {appointment.doctor.specialization} · {appointment.reason}
                    </p>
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
