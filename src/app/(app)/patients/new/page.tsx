import { PageHeader } from "@/components/shared/page-header";
import { PatientForm } from "@/components/patients/patient-form";

export const metadata = { title: "Register patient" };

export default function NewPatientPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Register patient" description="A patient ID is created automatically when you save." />
      <PatientForm mode="create" />
    </div>
  );
}
