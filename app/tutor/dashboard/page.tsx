"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, CheckCircle, Users } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { bookingsApi, profilesApi } from "@/lib/services";
import { formatDate, formatPrice } from "@/lib/utils";

export default function TutorDashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profileRes } = useQuery({
    queryKey: ["profile-me"],
    queryFn: () => profilesApi.getMe(),
    enabled: !!user,
  });

  const profile = profileRes as { data?: { id: string; tutorProfile?: { id: string } } };
  const tutorProfileId = profile?.data?.tutorProfile?.id ?? profile?.data?.id;

  const { data: bookingsRes } = useQuery({
    queryKey: ["tutor-bookings", tutorProfileId],
    queryFn: () => bookingsApi.getTutorBookings(tutorProfileId!),
    enabled: !!tutorProfileId,
  });

  const markComplete = useMutation({
    mutationFn: (id: string) =>
      bookingsApi.updateStatus(id, "COMPLETED"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tutor-bookings", tutorProfileId] });
    },
  });

  const bookings = (bookingsRes as { data?: unknown[] })?.data ?? [];
  const upcoming = (bookings as Array<{ status: string }>).filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING"
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome back, {user?.name?.split(" ")[0]}
      </h1>
      <p className="mt-1 text-slate-600">Manage your tutoring sessions</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming Sessions</h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
              {upcoming.length}
            </span>
          </CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <p className="text-slate-500">No upcoming sessions</p>
            ) : (
              <div className="space-y-4">
                {(upcoming as Array<{
                  id: string;
                  status: string;
                  price: number;
                  student?: { user?: { name: string } };
                  availableSlot?: { startTime: string; endTime: string };
                }>).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                  >
                    <div>
                      <p className="font-medium">
                        {b.student?.user?.name ?? "Student"}
                      </p>
                      <p className="text-sm text-slate-600">
                        {b.availableSlot
                          ? formatDate(b.availableSlot.startTime)
                          : "—"}
                      </p>
                      <p className="text-sm font-medium text-amber-600">
                        {formatPrice(b.price)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => markComplete.mutate(b.id)}
                      isLoading={markComplete.isPending}
                      className="gap-1"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Mark complete
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Quick Stats</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {upcoming.length}
                  </p>
                  <p className="text-sm text-slate-600">Upcoming sessions</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {(bookings as Array<{ status: string }>).filter(
                      (b) => b.status === "COMPLETED"
                    ).length}
                  </p>
                  <p className="text-sm text-slate-600">Total completed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
