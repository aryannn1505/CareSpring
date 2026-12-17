import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Briefcase, Eye, Pencil, Stethoscope, UserRoundPlus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteDoctor } from "@/actions/doctor-actions";
import { formatCurrency, formatDoctorId, parseIdSearch } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { DoctorAvatar } from "@/components/shared/doctor-avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SearchForm } from "@/components/shared/search-form";
import { AvailabilityBadge } from "@/components/shared/status-badges";

export const metadata = { title: "Doctors" };

export default async function DoctorsPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = (searchParams.q ?? "").trim();
  const idNumber = parseIdSearch(query, "DOC");

  const where: Prisma.DoctorWhereInput = query
    ? {
        OR: [
          { fullName: { contains: query, mode: "insensitive" } },
          { specialization: { contains: query, mode: "insensitive" } },
          ...(idNumber !== null ? [{ doctorNumber: idNumber }] : []),
        ],
      }
    : {};

  const doctors = await prisma.doctor.findMany({ where, orderBy: { fullName: "asc" } });

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Manage the medical staff and their availability."
        actions={
          <Button asChild>
            <Link href="/doctors/new">
              <UserRoundPlus className="h-4 w-4" />
              Add doctor
            </Link>
          </Button>
        }
      />

      <div className="mb-4">
        <SearchForm defaultValue={query} placeholder="Search by name, specialty or ID (DOC-0001)" clearHref="/doctors" />
      </div>

      {doctors.length === 0 ? (
        <Card>
          <EmptyState
            icon={Stethoscope}
            title={query ? "No doctors match your search" : "No doctors added yet"}
            description={query ? `Nothing found for "${query}". Try a name or specialty.` : "Add your first doctor to start booking appointments."}
            action={
              !query && (
                <Button asChild>
                  <Link href="/doctors/new">Add doctor</Link>
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="flex flex-col p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start gap-4">
                <DoctorAvatar name={doctor.fullName} imageUrl={doctor.imageUrl} size={64} />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold">Dr. {doctor.fullName}</h2>
                  <p className="text-sm font-semibold text-brand-700">{doctor.specialization}</p>
                  <p className="truncate text-xs text-ink-muted">{doctor.qualification}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-ink-soft">
                  <Briefcase className="h-4 w-4 text-ink-muted" />
                  {doctor.experienceYears} yrs experience
                </span>
                <span className="font-bold">{formatCurrency(doctor.consultationFee)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <AvailabilityBadge availability={doctor.availability} />
                  <span className="text-xs text-ink-muted">{formatDoctorId(doctor.doctorNumber)}</span>
                </div>
                <div className="flex">
                  <Button asChild variant="ghost" size="icon" aria-label={`View Dr. ${doctor.fullName}`}>
                    <Link href={`/doctors/${doctor.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" size="icon" aria-label={`Edit Dr. ${doctor.fullName}`}>
                    <Link href={`/doctors/${doctor.id}/edit`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>
                  <ConfirmDeleteButton
                    id={doctor.id}
                    action={deleteDoctor}
                    title={`Delete Dr. ${doctor.fullName}?`}
                    description="This permanently removes the doctor and all of their appointments. This can't be undone."
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
