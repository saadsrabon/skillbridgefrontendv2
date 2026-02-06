"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { bookingsApi } from "@/lib/services";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

export default function AdminBookingsPage() {
  const [startDate, setStartDate] = useState(() =>
    format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [status, setStatus] = useState("");

  const { data: bookingsRes, isLoading } = useQuery({
    queryKey: ["admin-bookings", startDate, endDate, status],
    queryFn: () =>
      bookingsApi.getRange({
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate + "T23:59:59").toISOString(),
        status: status || undefined,
      }),
  });

  const bookings = (bookingsRes as { data?: unknown[] })?.data ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
      <p className="mt-1 text-slate-600">View all platform bookings</p>

      <div className="mt-8 flex flex-wrap gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Start date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            End date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
          >
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      <Card className="mt-6 overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
            </div>
          ) : (bookings as unknown[]).length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              No bookings found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Tutor
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(bookings as Array<{
                    id: string;
                    createdAt: string;
                    status: string;
                    price: number;
                    tutor?: { user?: { name: string } };
                    student?: { user?: { name: string } };
                  }>).map((b) => (
                    <tr
                      key={b.id}
                      className="border-b border-slate-100 hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 text-slate-900">
                        {format(new Date(b.createdAt), "MMM d, yyyy")}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {b.tutor?.user?.name ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {b.student?.user?.name ?? "—"}
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {formatPrice(b.price)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            b.status === "COMPLETED"
                              ? "bg-green-100 text-green-800"
                              : b.status === "CANCELLED"
                                ? "bg-slate-100 text-slate-600"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
