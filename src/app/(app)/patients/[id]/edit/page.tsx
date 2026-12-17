import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/dates";
import { PageHeader } from "@/components/shared/page-header";
import { PatientForm } from "@/components/patients/patient-form";

export const metadata = { title: "Edit patient" };

export default async function EditPatientPage({ params }: { params: { id: string } }) {
  const patient = await prisma.patient.findUnique({ where: { id: params.id } });
  if (!patient) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={`Edit ${patient.fullName}`} description="Update the patient's details and save your changes." />
      <PatientForm
        mode="edit"
        patientId={patient.id}
        defaultValues={{
          fullName: patient.fullName,
          dateOfBirth: toDateInputValue(patient.dateOfBirth),
          gender: patient.gender,
          phone: patient.phone,
          email: patient.email,
          address: patient.address,
          bloodGroup: patient.bloodGroup,
          emergencyContactName: patient.emergencyContactName,
          emergencyContactPhone: patient.emergencyContactPhone,
        }}
      />
    </div>
  );
}
