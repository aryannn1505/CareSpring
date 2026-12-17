"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Bell,
  CalendarDays,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";
import { HOSPITAL_NAME, HOSPITAL_TAGLINE } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  user,
  todayCount,
  todayDate,
  children,
}: {
  user: { name: string; email: string };
  todayCount: number; // scheduled appointments today (shown on the bell)
  todayDate: string; // "2026-12-17"
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false); // desktop: narrow sidebar
  const [mobileOpen, setMobileOpen] = useState(false); // mobile: slide-in drawer

  // Close the mobile drawer after navigating
  useEffect(() => setMobileOpen(false), [pathname]);

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <div className="min-h-screen">
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden />
      )}

      {/* ---------- Sidebar ---------- */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-all duration-200",
          collapsed ? "lg:w-[76px]" : "lg:w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div className={cn("leading-tight", collapsed && "lg:hidden")}>
            <p className="text-base font-extrabold text-ink">{HOSPITAL_NAME}</p>
            <p className="text-xs text-ink-muted">{HOSPITAL_TAGLINE}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors",
                isActive(href) ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-slate-100 hover:text-ink",
                collapsed && "lg:justify-center lg:px-0"
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className={cn(collapsed && "lg:hidden")}>{label}</span>
            </Link>
          ))}
        </nav>

        {/* User profile section */}
        <div className="border-t border-slate-100 p-3">
          <div className={cn("flex items-center gap-3 rounded-lg p-2", collapsed && "lg:justify-center")}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {getInitials(user.name)}
            </div>
            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-ink-muted">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              aria-label="Sign out"
              title="Sign out"
              className={cn(
                "rounded-lg p-2 text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink",
                collapsed && "lg:hidden"
              )}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ---------- Main area ---------- */}
      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-64")}>
        {/* Top navigation bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-ink-soft hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-lg p-2 text-ink-soft hover:bg-slate-100 lg:block"
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>

          {/* Global search: a plain GET form that opens the patients page with ?q=... */}
          <form action="/patients" method="get" className="relative hidden max-w-sm flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              name="q"
              placeholder="Search patients by name or ID"
              aria-label="Search patients by name or ID"
              className="h-10 w-full rounded-lg border border-slate-200 bg-canvas pl-9 pr-3 text-sm placeholder:text-ink-muted focus-visible:border-brand-500 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30"
            />
          </form>

          <div className="ml-auto flex items-center gap-2">
            {/* Bell: opens today's scheduled appointments */}
            <Link
              href={`/appointments?date=${todayDate}&status=SCHEDULED`}
              aria-label={`${todayCount} scheduled appointments today`}
              title="Today's scheduled appointments"
              className="relative rounded-lg p-2 text-ink-soft transition-colors hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" />
              {todayCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {todayCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
