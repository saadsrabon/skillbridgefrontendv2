"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, MoreVertical, Ban, CheckCircle } from "lucide-react";
import { adminApi } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const { data: usersRes, isLoading } = useQuery({
    queryKey: ["admin-users", search, role, status, page],
    queryFn: () =>
      adminApi.getUsers({
        q: search || undefined,
        role: role || undefined,
        status: status || undefined,
        page,
        limit: 10,
      }),
  });

  const updateStatus = useMutation({
    mutationFn: ({
      userId,
      status: s,
    }: {
      userId: string;
      status: "ACTIVE" | "SUSPENDED" | "BANNED";
    }) => adminApi.updateUserStatus(userId, s),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setMenuOpen(null);
    },
  });

  const raw = usersRes as Record<string, unknown>;
  const usersData = (raw?.data ?? raw) as {
    users?: Array<{ id: string; name: string; email: string; role: string; status?: string }>;
    pagination?: { total?: number; totalPages?: number };
  };
  const users = usersData?.users ?? [];
  const pagination = usersData?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Users</h1>
      <p className="mt-1 text-slate-600">Manage platform users</p>

      <div className="mt-8 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search users..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border-2 border-slate-200 py-2.5 pl-11 pr-4 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
        >
          <option value="">All roles</option>
          <option value="STUDENT">Student</option>
          <option value="TUTOR">Tutor</option>
          <option value="ADMIN">Admin</option>
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border-2 border-slate-200 px-4 py-2.5 focus:border-amber-400 focus:outline-none"
        >
          <option value="">All status</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="BANNED">Banned</option>
        </select>
      </div>

      <Card className="mt-6 overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              No users found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Role
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-700">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-medium text-slate-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-slate-100 hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {u.name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            u.status === "ACTIVE"
                              ? "bg-green-100 text-green-800"
                              : u.status === "BANNED"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {u.status ?? "ACTIVE"}
                        </span>
                      </td>
                      <td className="relative px-6 py-4 text-right">
                        <button
                          onClick={() =>
                            setMenuOpen(menuOpen === u.id ? null : u.id)
                          }
                          className="rounded-lg p-2 hover:bg-slate-100"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                        {menuOpen === u.id && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setMenuOpen(null)}
                              aria-hidden="true"
                            />
                            <div className="absolute right-6 top-full z-50 mt-1 w-48 rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
                              <button
                                onClick={() =>
                                  updateStatus.mutate({
                                    userId: u.id,
                                    status: "ACTIVE",
                                  })
                                }
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <CheckCircle className="h-4 w-4" />
                                Activate
                              </button>
                              <button
                                onClick={() =>
                                  updateStatus.mutate({
                                    userId: u.id,
                                    status: "SUSPENDED",
                                  })
                                }
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                Suspend
                              </button>
                              <button
                                onClick={() =>
                                  updateStatus.mutate({
                                    userId: u.id,
                                    status: "BANNED",
                                  })
                                }
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                <Ban className="h-4 w-4" />
                                Ban
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-600">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
