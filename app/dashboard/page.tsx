"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Calendar, BookOpen, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { bookingsApi, profilesApi } from "@/lib/services";
import { formatDate } from "@/lib/utils";

export default function StudentDashboardPage() {
  const { user } = useAuth();

  const { data: profileRes } = useQuery({
    queryKey: ["profile-me"],
    queryFn: () => profilesApi.getMe(),
    enabled: !!user,
  });
  const profileId = (profileRes as { data?: { id: string } })?.data?.id ?? user?.id;

  const { data: bookingsRes } = useQuery({
    queryKey: ["student-bookings", profileId],
    queryFn: () => bookingsApi.getStudentBookings(profileId!),
    enabled: !!profileId,
  });

  const bookings = (bookingsRes as { data?: unknown[] })?.data ?? [];
  const upcoming = (bookings as Array<{ status: string }>).filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING"
  );
  const past = (bookings as Array<{ status: string }>).filter(
    (b) => b.status === "COMPLETED" || b.status === "CANCELLED"
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome back, {user?.name?.split(" ")[0]}
      </h1>
      <p className="mt-1 text-slate-600">Here&apos;s your learning overview</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming Sessions</h2>
            <Link href="/dashboard/bookings">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <p className="text-slate-500">No upcoming sessions</p>
            ) : (
              <div className="space-y-4">
                {(upcoming as Array<{
                  id: string;
                  tutor?: { user?: { name: string } };
                  availableSlot?: { startTime: string };
                  status: string;
                }>).slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                  >
                    <div>
                      <p className="font-medium">
                        {b.tutor?.user?.name ?? "Tutor"}
                      </p>
                      <p className="text-sm text-slate-600">
                        {b.availableSlot
                          ? formatDate(b.availableSlot.startTime)
                          : "—"}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold">Quick Actions</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/tutors">
              <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-amber-200 hover:bg-amber-50/50">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">Find a tutor</p>
                  <p className="text-sm text-slate-600">
                    Browse and book sessions
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400" />
              </div>
            </Link>
            <Link href="/dashboard/bookings">
              <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-amber-200 hover:bg-amber-50/50">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Calendar className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">My bookings</p>
                  <p className="text-sm text-slate-600">
                    View and manage sessions
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
