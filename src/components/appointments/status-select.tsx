"use client";

import { useState } from "react";
import { toast } from "sonner";
import { updateAppointmentStatus } from "@/actions/appointment-actions";
import { STATUS_LABELS, STATUS_VALUES, type StatusValue } from "@/lib/constants";
import { cn } from "@/lib/utils";

const tones: Record<StatusValue, string> = {
  SCHEDULED: "border-sky-200 bg-sky-50 text-sky-700",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CANCELLED: "border-red-200 bg-red-50 text-red-700",
};

// A dropdown that changes an appointment's status straight away.
export function StatusSelect({ appointmentId, status }: { appointmentId: string; status: StatusValue }) {
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = event.target.value as StatusValue;
    setIsSaving(true);
    try {
      const result = await updateAppointmentStatus(appointmentId, newStatus);
      if (result.success) toast.success(result.message ?? "Status updated");
      else toast.error(result.error);
    } catch {
      toast.error("Couldn't update the status. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <select
      value={status}
      onChange={handleChange}
      disabled={isSaving}
      aria-label="Appointment status"
      className={cn(
        "h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50",
        tones[status]
      )}
    >
      {STATUS_VALUES.map((value) => (
        <option key={value} value={value}>
          {STATUS_LABELS[value]}
        </option>
      ))}
    </select>
  );
}
