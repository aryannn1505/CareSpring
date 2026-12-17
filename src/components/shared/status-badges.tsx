import { Badge } from "@/components/ui/badge";
import {
  AVAILABILITY_LABELS,
  STATUS_LABELS,
  type AvailabilityValue,
  type StatusValue,
} from "@/lib/constants";

export function AppointmentStatusBadge({ status }: { status: StatusValue }) {
  const tone = { SCHEDULED: "info", COMPLETED: "success", CANCELLED: "danger" } as const;
  return <Badge tone={tone[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function AvailabilityBadge({ availability }: { availability: AvailabilityValue }) {
  const tone = { AVAILABLE: "success", ON_LEAVE: "warning" } as const;
  return <Badge tone={tone[availability]}>{AVAILABILITY_LABELS[availability]}</Badge>;
}
