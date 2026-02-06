"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, User, Clock } from "lucide-react";
import { useRequireAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/tutor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tutor/availability", label: "Availability", icon: Clock },
  { href: "/tutor/profile", label: "Profile", icon: User },
];

export default function TutorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useRequireAuth(["TUTOR"]);
  const pathname = usePathname();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="shrink-0 lg:w-56">
          <nav className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:flex-col">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-amber-50 text-amber-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
