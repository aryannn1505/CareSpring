import { PageHeader } from "@/components/shared/page-header";
import { DoctorForm } from "@/components/doctors/doctor-form";

export const metadata = { title: "Add doctor" };

export default function NewDoctorPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add doctor" description="A doctor ID is created automatically when you save." />
      <DoctorForm mode="create" />
    </div>
  );
}
