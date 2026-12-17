import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDays, getHospitalNow, startOfDay, toDateInputValue } from "@/lib/dates";
import { AppShell } from "@/components/layout/app-shell";

// Every page uses live database data, so never pre-build them.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const now = getHospitalNow();
  const todayStart = startOfDay(now);
  const todayCount = await prisma.appointment.count({
    where: { appointmentDate: { gte: todayStart, lt: addDays(todayStart, 1) }, status: "SCHEDULED" },
  });

  return (
    <AppShell
      user={{ name: session.user.name ?? "Admin", email: session.user.email ?? "" }}
      todayCount={todayCount}
      todayDate={toDateInputValue(now)}
    >
      {children}
    </AppShell>
  );
}
