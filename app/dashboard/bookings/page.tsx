"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Calendar, Star } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { bookingsApi, profilesApi } from "@/lib/services";
import { formatDate, formatPrice } from "@/lib/utils";

export default function StudentBookingsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");
  const [reviewModal, setReviewModal] = useState<{
    bookingId: string;
    tutorName: string;
  } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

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

  const cancelBooking = useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-bookings", profileId] });
    },
  });

  const leaveReview = useMutation({
    mutationFn: ({ id, rating, comment }: { id: string; rating: number; comment?: string }) =>
      bookingsApi.leaveReview(id, { rating, comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-bookings", profileId] });
      setReviewModal(null);
      setReviewComment("");
      setReviewRating(5);
    },
  });

  const bookings = (bookingsRes as { data?: unknown[] })?.data ?? [];
  const upcoming = (bookings as Array<{ status: string }>).filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING"
  );
  const past = (bookings as Array<{ status: string }>).filter(
    (b) => b.status === "COMPLETED" || b.status === "CANCELLED"
  );

  const displayed = activeTab === "upcoming" ? upcoming : past;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
      <p className="mt-1 text-slate-600">Manage your tutoring sessions</p>

      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setActiveTab("upcoming")}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "upcoming"
              ? "bg-amber-500 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setActiveTab("past")}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "past"
              ? "bg-amber-500 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Past
        </button>
      </div>

      <div className="mt-8 space-y-4">
        {displayed.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-slate-300" />
              <p className="mt-4 text-slate-600">
                {activeTab === "upcoming"
                  ? "No upcoming sessions"
                  : "No past sessions"}
              </p>
              {activeTab === "upcoming" && (
                <Button asChild className="mt-4">
                  <Link href="/tutors">Find a tutor</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          (displayed as Array<{
            id: string;
            status: string;
            price: number;
            tutor?: { user?: { name: string }; hourlyRate?: number };
            availableSlot?: { startTime: string; endTime: string };
            review?: { id: string };
          }>).map((b) => (
            <Card key={b.id}>
              <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">
                    {b.tutor?.user?.name ?? "Tutor"}
                  </p>
                  <p className="text-sm text-slate-600">
                    {b.availableSlot ? (
                      <>
                        {formatDate(b.availableSlot.startTime)} -{" "}
                        {new Date(b.availableSlot.endTime).toLocaleTimeString(
                          [],
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </p>
                  <p className="mt-1 font-medium text-amber-600">
                    {formatPrice(b.price)}
                  </p>
                  <span
                    className={`mt-2 inline-block rounded-full px-2 py-1 text-xs font-medium ${
                      b.status === "COMPLETED"
                        ? "bg-green-100 text-green-800"
                        : b.status === "CANCELLED"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <div className="flex gap-2">
                  {activeTab === "upcoming" &&
                    b.status !== "CANCELLED" &&
                    !b.review && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => cancelBooking.mutate(b.id)}
                        isLoading={cancelBooking.isPending}
                      >
                        Cancel
                      </Button>
                    )}
                  {activeTab === "past" &&
                    b.status === "COMPLETED" &&
                    !b.review && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setReviewModal({
                            bookingId: b.id,
                            tutorName: b.tutor?.user?.name ?? "Tutor",
                          })
                        }
                      >
                        <Star className="mr-1 h-4 w-4" />
                        Leave review
                      </Button>
                    )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold">
                Review {reviewModal.tutorName}
              </h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Rating
                  </label>
                  <div className="mt-2 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewRating(n)}
                        className={`rounded-lg p-2 transition-colors ${
                          n <= reviewRating
                            ? "text-amber-500"
                            : "text-slate-300"
                        }`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            n <= reviewRating ? "fill-amber-500" : ""
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Comment (optional)
                  </label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                    className="mt-2 w-full rounded-xl border-2 border-slate-200 px-4 py-3 focus:border-amber-400 focus:outline-none"
                    placeholder="How was your session?"
                  />
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button
                  onClick={() =>
                    leaveReview.mutate({
                      id: reviewModal.bookingId,
                      rating: reviewRating,
                      comment: reviewComment || undefined,
                    })
                  }
                  isLoading={leaveReview.isPending}
                >
                  Submit review
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setReviewModal(null);
                    setReviewComment("");
                    setReviewRating(5);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
