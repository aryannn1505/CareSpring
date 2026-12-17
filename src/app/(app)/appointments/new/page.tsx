import Link from "next/link";
import { Stethoscope, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHospitalNow, toDateInputValue } from "@/lib/dates";
import { formatDoctorId, formatPatientId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Book appointment" };

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: { patientId?: string; doctorId?: string };
}) {
  // Load the people the receptionist can choose from
  const [patients, doctors] = await Promise.all([
    prisma.patient.findMany({ orderBy: { fullName: "asc" }, select: { id: true, fullName: true, patientNumber: true } }),
    prisma.doctor.findMany({
      where: { availability: "AVAILABLE" },
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true, specialization: true, doctorNumber: true },
    }),
  ]);

  const header = <PageHeader title="Book appointment" description="Pick a patient, an available doctor and a time slot." />;

  // Can't book without at least one patient and one available doctor
  if (patients.length === 0 || doctors.length === 0) {
    const missingPatients = patients.length === 0;
    return (
      <div className="mx-auto max-w-3xl">
        {header}
        <Card>
          <EmptyState
            icon={missingPatients ? Users : Stethoscope}
            title={missingPatients ? "Register a patient first" : "No doctors are available"}
            description={
              missingPatients
                ? "Appointments are booked for registered patients."
                : "Add a doctor, or mark an existing doctor as available, to book appointments."
            }
            action={
              <Button asChild>
                <Link href={missingPatients ? "/patients/new" : "/doctors"}>{missingPatients ? "Register patient" : "Go to doctors"}</Link>
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  // Only pre-select ids that really exist in the lists
  const patientId = patients.some((p) => p.id === searchParams.patientId) ? searchParams.patientId : undefined;
  const doctorId = doctors.some((d) => d.id === searchParams.doctorId) ? searchParams.doctorId : undefined;

  return (
    <div className="mx-auto max-w-3xl">
      {header}
      <AppointmentForm
        minDate={toDateInputValue(getHospitalNow())}
        patients={patients.map((p) => ({ id: p.id, label: `${p.fullName} (${formatPatientId(p.patientNumber)})` }))}
        doctors={doctors.map((d) => ({
          id: d.id,
          label: `Dr. ${d.fullName} · ${d.specialization} (${formatDoctorId(d.doctorNumber)})`,
        }))}
        defaultValues={{ patientId, doctorId }}
      />
    </div>
  );
}
