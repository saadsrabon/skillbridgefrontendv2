"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, Calendar, BookOpen, FolderTree } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Card, CardContent } from "@/components/ui/card";
import { adminApi, bookingsApi } from "@/lib/services";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  const { data: usersRes } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi.getUsers({ limit: 1 }),
    enabled: !!user,
  });

  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 1);
  const endDate = new Date();

  const { data: bookingsRes } = useQuery({
    queryKey: ["admin-bookings-range", startDate.toISOString(), endDate.toISOString()],
    queryFn: () =>
      bookingsApi.getRange({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      }),
    enabled: !!user,
  });

  const usersData = usersRes as { data?: { users?: unknown[]; pagination?: { total: number } } };
  const userCount = usersData?.data?.pagination?.total ?? usersData?.data?.users?.length ?? 0;
  const bookings = (bookingsRes as { data?: unknown[] })?.data ?? [];
  const completedBookings = (bookings as Array<{ status: string }>).filter(
    (b) => b.status === "COMPLETED"
  ).length;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      <p className="mt-1 text-slate-600">
        Welcome back, {user?.name?.split(" ")[0]}
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{userCount}</p>
              <p className="text-sm text-slate-600">Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {(bookings as unknown[]).length}
              </p>
              <p className="text-sm text-slate-600">Bookings (30 days)</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {completedBookings}
              </p>
              <p className="text-sm text-slate-600">Completed Sessions</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <FolderTree className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">—</p>
              <p className="text-sm text-slate-600">Categories</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
