"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, addDays, setHours, setMinutes } from "date-fns";
import { Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { slotsApi, profilesApi } from "@/lib/services";

export default function TutorAvailabilityPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const { data: profileRes } = useQuery({
    queryKey: ["profile-me"],
    queryFn: () => profilesApi.getMe(),
    enabled: !!user,
  });

  const profile = profileRes as { data?: { id: string; tutorProfile?: { id: string } } };
  const tutorProfileId = profile?.data?.tutorProfile?.id ?? profile?.data?.id;

  const { data: slotsRes } = useQuery({
    queryKey: ["tutor-slots", tutorProfileId],
    queryFn: () => slotsApi.getTutorSlots(tutorProfileId!, false),
    enabled: !!tutorProfileId,
  });

  const createSlot = useMutation({
    mutationFn: () => {
      const d = new Date(date);
      const [sh, sm] = startTime.split(":").map(Number);
      const [eh, em] = endTime.split(":").map(Number);
      const start = setMinutes(setHours(d, sh), sm);
      const end = setMinutes(setHours(d, eh), em);
      return slotsApi.create({
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tutor-slots", tutorProfileId] });
      setDate(format(addDays(new Date(), 1), "yyyy-MM-dd"));
      setStartTime("09:00");
      setEndTime("10:00");
    },
  });

  const deleteSlot = useMutation({
    mutationFn: (id: string) => slotsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tutor-slots", tutorProfileId] });
    },
  });

  const slots = (slotsRes as { data?: unknown[] })?.data ?? [];
  const futureSlots = (slots as Array<{ id: string; startTime: string; endTime: string; isBooked?: boolean }>).filter(
    (s) => new Date(s.startTime) > new Date()
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Availability</h1>
      <p className="mt-1 text-slate-600">Set your available time slots for tutoring</p>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-lg font-semibold">Add new slot</h2>
          <p className="text-sm text-slate-600">
            Add time slots when you&apos;re available for sessions
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd")}
                className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Start time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                End time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => createSlot.mutate()}
                isLoading={createSlot.isPending}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add slot
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-lg font-semibold">Your slots</h2>
          <p className="text-sm text-slate-600">
            Upcoming available slots (booked slots are excluded)
          </p>
        </CardHeader>
        <CardContent>
          {futureSlots.length === 0 ? (
            <p className="text-slate-500">No upcoming slots. Add some above.</p>
          ) : (
            <div className="space-y-3">
              {futureSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                >
                  <span>
                    {format(new Date(slot.startTime), "EEE, MMM d, yyyy")} —{" "}
                    {format(new Date(slot.startTime), "h:mm a")} -{" "}
                    {format(new Date(slot.endTime), "h:mm a")}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteSlot.mutate(slot.id)}
                    disabled={slot.isBooked}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
