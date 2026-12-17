import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Eye, Pencil, UserPlus, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deletePatient } from "@/actions/patient-actions";
import { BLOOD_GROUP_LABELS, GENDER_LABELS, HOSPITAL_TIMEZONE } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { calculateAge, formatPatientId, parseIdSearch } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { SearchForm } from "@/components/shared/search-form";

export const metadata = { title: "Patients" };

export default async function PatientsPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = (searchParams.q ?? "").trim();

  // Build the database filter. Empty search = no filter = all patients.
  const idNumber = parseIdSearch(query, "PAT");
  const where: Prisma.PatientWhereInput = query
    ? {
        OR: [
          { fullName: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          ...(idNumber !== null ? [{ patientNumber: idNumber }] : []),
        ],
      }
    : {};

  const patients = await prisma.patient.findMany({ where, orderBy: { registeredAt: "desc" }, take: 100 });
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Patients"
        description="Register, search and manage patient records."
        actions={
          <Button asChild>
            <Link href="/patients/new">
              <UserPlus className="h-4 w-4" />
              Register patient
            </Link>
          </Button>
        }
      />

      <div className="mb-4">
        <SearchForm defaultValue={query} placeholder="Search by name, email or ID (PAT-0001)" clearHref="/patients" />
      </div>

      <Card className="overflow-hidden">
        {patients.length === 0 ? (
          <EmptyState
            icon={Users}
            title={query ? "No patients match your search" : "No patients registered yet"}
            description={query ? `Nothing found for "${query}". Try a different name or ID.` : "Register your first patient to get started."}
            action={
              !query && (
                <Button asChild>
                  <Link href="/patients/new">Register patient</Link>
                </Button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-3 py-3">Age / gender</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Blood group</th>
                  <th className="px-3 py-3">Registered</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((patient) => (
                  <tr key={patient.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <Link href={`/patients/${patient.id}`} className="flex items-center gap-3">
                        <InitialsAvatar name={patient.fullName} />
                        <div>
                          <p className="font-semibold text-ink">{patient.fullName}</p>
                          <p className="text-xs text-ink-muted">{formatPatientId(patient.patientNumber)}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-ink-soft">
                      {calculateAge(patient.dateOfBirth, now)} yrs · {GENDER_LABELS[patient.gender]}
                    </td>
                    <td className="px-3 py-3 text-ink-soft">{patient.phone}</td>
                    <td className="px-3 py-3">
                      <Badge tone="brand">{BLOOD_GROUP_LABELS[patient.bloodGroup]}</Badge>
                    </td>
                    <td className="px-3 py-3 text-ink-soft">{formatDate(patient.registeredAt, HOSPITAL_TIMEZONE)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" aria-label={`View ${patient.fullName}`}>
                          <Link href={`/patients/${patient.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" size="icon" aria-label={`Edit ${patient.fullName}`}>
                          <Link href={`/patients/${patient.id}/edit`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <ConfirmDeleteButton
                          id={patient.id}
                          action={deletePatient}
                          title={`Delete ${patient.fullName}?`}
                          description="This permanently removes the patient and all of their appointments. This can't be undone."
                        />
                      </div>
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
