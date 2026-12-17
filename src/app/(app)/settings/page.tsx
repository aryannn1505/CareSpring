import { getServerSession } from "next-auth";
import { ShieldAlert } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { CURRENCY, HOSPITAL_NAME, HOSPITAL_TIMEZONE } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SignOutButton } from "@/components/layout/sign-out-button";

export const metadata = { title: "Settings" };

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-sm">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}

// Basic placeholder: shows the current configuration (read-only).
export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" description="Account and hospital configuration. Editing settings isn't available in this version." />

      <Card>
        <CardHeader>
          <CardTitle>Your account</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-slate-100">
            <Row label="Name" value={session?.user?.name ?? "-"} />
            <Row label="Email" value={session?.user?.email ?? "-"} />
          </dl>
          <div className="mt-4">
            <SignOutButton />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hospital</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-slate-100">
            <Row label="Name" value={HOSPITAL_NAME} />
            <Row label="Timezone" value={HOSPITAL_TIMEZONE} />
            <Row label="Currency" value={CURRENCY.code} />
          </dl>
          <p className="mt-3 text-xs text-ink-muted">Change these values in src/lib/constants.ts.</p>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50/60 p-5">
        <div className="flex gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-sm text-amber-900">
            <p className="font-bold">Demo application</p>
            <p className="mt-1">
              This project is for learning. Use fictional data only. It does not include audit logs, role-based
              access, encryption of stored records or the compliance controls that real patient data requires.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
