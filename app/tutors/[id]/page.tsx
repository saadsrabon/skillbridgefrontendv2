"use client";

import { use, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, DollarSign, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { profilesApi, slotsApi, bookingsApi } from "@/lib/services";
import { useAuth } from "@/components/providers/auth-provider";
import { formatPrice, cn } from "@/lib/utils";
import type {
  User,
  TutorProfile,
  AvailabilitySlot,
} from "@/lib/types";

/* =========================
   Component
========================= */

export default function TutorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  /* -------------------------
     Tutor (User root)
  ------------------------- */
  const { data: tutor, isLoading } = useQuery<User>({
    queryKey: ["tutor-profile", id],
    queryFn: () => profilesApi.getTutorById(id),
    enabled: !!id,
  });

  /* -------------------------
     Stable date range
  ------------------------- */
  const range = useMemo(() => {
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 14);
    return {
      startIso: start.toISOString(),
      endIso: end.toISOString(),
    };
  }, []);

  /* -------------------------
     Slots
  ------------------------- */
  const { data: slotsRes } = useQuery<{ data: AvailabilitySlot[] }>({
    queryKey: ["tutor-slots", id, range.startIso, range.endIso],
    queryFn: () =>
      slotsApi.getAvailable(id, range.startIso, range.endIso),
    enabled: !!id,
  });

  const slots = slotsRes?.data ?? [];

  /* -------------------------
     Booking
  ------------------------- */
  const createBooking = useMutation({
    mutationFn: (slotId: string) => {
      if (!tutor || tutor.profileType !== "TUTOR") {
        throw new Error("Invalid tutor");
      }

      const profile = tutor.profile as TutorProfile;

      return bookingsApi.create({
        tutorId: profile.id,
        availableSlotId: slotId,
        price: profile.hourlyRate,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tutor-slots", id] });
      setSelectedSlot(null);
      window.location.href = "/dashboard/bookings";
    },
  });

  if (isLoading || !tutor || tutor.profileType !== "TUTOR") {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl animate-pulse space-y-6">
          <div className="h-48 rounded-2xl bg-slate-100" />
          <div className="h-64 rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  const profile = tutor.profile as TutorProfile;

  const subjects =
    profile.tutorSubjects
      ?.map((s) => s.subject?.name)
      .filter(Boolean) ?? [];

  const isStudent = user?.role === "STUDENT";

  /* =========================
     Render
  ========================= */

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-4xl">
        {/* Profile Card */}
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
          <div className="flex gap-8">
            <div className="relative h-32 w-32 rounded-2xl bg-slate-100 overflow-hidden">
              {tutor.image ? (
                <Image
                  src={tutor.image}
                  alt={tutor.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-amber-500">
                  {tutor.name[0]}
                </div>
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-3xl font-bold">{tutor.name}</h1>
              <p className="mt-2 text-slate-600">{profile.headline}</p>

              <div className="mt-4 flex gap-4">
                <span className="flex items-center gap-1 text-amber-600">
                  <Star className="h-5 w-5 fill-amber-400" />
                  {profile.ratings.toFixed(1)}
                </span>
                <span className="text-slate-600">
                  ({profile.reviewscount} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="h-5 w-5" />
                  {formatPrice(profile.hourlyRate)}/hr
                </span>
              </div>

              {subjects.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 border-t pt-8">
            <h2 className="font-semibold">About</h2>
            <p className="mt-2 text-slate-600">{profile.bio}</p>
          </div>
        </div>

        {/* Booking */}
        <div className="mt-8 rounded-2xl border bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold">Book a Session</h2>

          {!user ? (
            <p className="mt-4">
              <Link href="/login" className="text-amber-600">
                Login
              </Link>{" "}
              or{" "}
              <Link href="/register" className="text-amber-600">
                register
              </Link>
            </p>
          ) : !isStudent ? (
            <p className="mt-4 text-slate-600">
              Only students can book sessions.
            </p>
          ) : (
            <>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {slots.map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot.id)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-left",
                      selectedSlot === slot.id
                        ? "border-amber-500 bg-amber-50"
                        : "hover:border-amber-300"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(slot.startTime), "EEE, MMM d")}
                    </div>
                    <div className="text-sm text-slate-600">
                      {format(new Date(slot.startTime), "h:mm a")} –{" "}
                      {format(new Date(slot.endTime), "h:mm a")}
                    </div>
                  </button>
                ))}
              </div>

              {selectedSlot && (
                <div className="mt-6 flex gap-4">
                  <Button
                    onClick={() => createBooking.mutate(selectedSlot)}
                    isLoading={createBooking.isPending}
                  >
                    Confirm — {formatPrice(profile.hourlyRate)}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedSlot(null)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
