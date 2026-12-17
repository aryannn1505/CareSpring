import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { DoctorForm } from "@/components/doctors/doctor-form";
import type { SPECIALIZATIONS } from "@/lib/constants";

export const metadata = { title: "Edit doctor" };

export default async function EditDoctorPage({ params }: { params: { id: string } }) {
  const doctor = await prisma.doctor.findUnique({ where: { id: params.id } });
  if (!doctor) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={`Edit Dr. ${doctor.fullName}`} description="Update the doctor's details and save your changes." />
      <DoctorForm
        mode="edit"
        doctorId={doctor.id}
        defaultValues={{
          fullName: doctor.fullName,
          specialization: doctor.specialization as (typeof SPECIALIZATIONS)[number],
          qualification: doctor.qualification,
          experienceYears: doctor.experienceYears,
          phone: doctor.phone,
          email: doctor.email,
          consultationFee: doctor.consultationFee,
          availability: doctor.availability,
          imageUrl: doctor.imageUrl ?? "",
        }}
      />
    </div>
  );
}
