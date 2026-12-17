import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { HeartPulse } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { HOSPITAL_NAME } from "@/lib/constants";
import { HospitalIllustration } from "@/components/shared/illustrations";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  // Already logged in? Go straight to the dashboard.
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  const showDemo = process.env.SHOW_DEMO_CREDENTIALS === "true";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: welcome panel with illustration */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-sky-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <HeartPulse className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold">{HOSPITAL_NAME}</span>
        </div>
        <div>
          <HospitalIllustration className="mx-auto mb-8 w-full max-w-md" />
          <h2 className="max-w-md text-3xl font-extrabold leading-tight">
            Patients, doctors and appointments in one calm place.
          </h2>
          <p className="mt-3 max-w-md text-brand-100">
            A demo hospital management system. Every record you see here is fictional.
          </p>
        </div>
        <p className="text-sm text-brand-100">Not for real patient data.</p>
      </div>

      {/* Right: sign-in form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <HeartPulse className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold">{HOSPITAL_NAME}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Sign in</h1>
          <p className="mb-6 mt-1 text-sm text-ink-soft">Use your administrator account to continue.</p>
          <LoginForm />
          {showDemo && (
            <p className="mt-6 rounded-lg bg-brand-50 p-3 text-xs text-brand-800">
              Demo account: use the email and password you set as SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD
              (defaults: admin@example.com / ChangeMe-12345).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
