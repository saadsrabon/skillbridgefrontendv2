"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { TutorCard } from "@/components/tutor/tutor-card";
import { profilesApi, categoriesApi, subjectsApi } from "@/lib/services";

import { Button } from "@/components/ui/button";

export default function TutorsPage() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [minRate, setMinRate] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sort, setSort] = useState("rating_desc");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const { data: categoriesRes } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.getAll(true),
  });

  const categories = Array.isArray(categoriesRes)
    ? categoriesRes
    : (categoriesRes as { data?: unknown[] })?.data ?? [];

  const { data: subjectsRes } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => subjectsApi.getAll(),
  });

  const subjects = (subjectsRes as { subjects?: unknown[] })?.subjects ?? [];

  const { data: tutorsRes, isLoading } = useQuery({
    queryKey: [
      "tutors",
      search,
      categoryId,
      subjectId,
      minRate,
      maxRate,
      minRating,
      sort,
      page,
    ],
    queryFn: () =>
      profilesApi.getTutors({
        q: search || undefined,
        categoryId: categoryId || undefined,
        subjectId: subjectId || undefined,
        minRate: minRate ? Number(minRate) : undefined,
        maxRate: maxRate ? Number(maxRate) : undefined,
        minRating: minRating ? Number(minRating) : undefined,
        sort,
        page,
        limit: 12,
      }),
  });

const rawData = tutorsRes?.data;

const tutors = Array.isArray(rawData)
  ? rawData
  : Array.isArray((rawData as any)?.data)
    ? (rawData as any).data
    : [];

const totalPages =
  (tutorsRes as any)?.pagination?.totalPages ??
  (rawData as any)?.pagination?.totalPages ??
  1;



  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Find Tutors</h1>
        <p className="mt-2 text-slate-600">
          Browse our expert tutors and book a session today
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Filters sidebar */}
        <aside
          className={`space-y-4 lg:w-72 ${
            showFilters ? "block" : "hidden lg:block"
          }`}
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Filters</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubjectId("");
                    setPage(1);
                  }}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-slate-900 focus:border-amber-400 focus:outline-none"
                >
                  <option value="">All</option>
                  {(categories as Array<{ id: string; name: string }>).map(
                    (c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Subject
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-slate-900 focus:border-amber-400 focus:outline-none"
                >
                  <option value="">All</option>
                  {(subjects as Array<{ id: string; name: string }>).map(
                    (s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-sm text-slate-700">
                    Min $/hr
                  </label>
                  <input
                    type="number"
                    value={minRate}
                    onChange={(e) => {
                      setMinRate(e.target.value);
                      setPage(1);
                    }}
                    placeholder="0"
                    className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-slate-700">
                    Max $/hr
                  </label>
                  <input
                    type="number"
                    value={maxRate}
                    onChange={(e) => {
                      setMaxRate(e.target.value);
                      setPage(1);
                    }}
                    placeholder="100"
                    className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Min Rating
                </label>
                <select
                  value={minRating}
                  onChange={(e) => {
                    setMinRating(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-slate-900 focus:border-amber-400 focus:outline-none"
                >
                  <option value="">Any</option>
                  <option value="4">4+</option>
                  <option value="3">3+</option>
                  <option value="2">2+</option>
                </select>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  setSearch("");
                  setCategoryId("");
                  setSubjectId("");
                  setMinRate("");
                  setMaxRate("");
                  setMinRating("");
                  setSort("rating_desc");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search tutors by name, subject..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border-2 border-slate-200 py-2.5 pl-11 pr-4 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border-2 border-slate-200 px-4 py-2.5 text-slate-900 focus:border-amber-400 focus:outline-none"
              >
                <option value="rating_desc">Highest Rated</option>
                <option value="rate_asc">Price: Low to High</option>
                <option value="rate_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
              <Button
                variant="outline"
                className="lg:hidden"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          ) : tutors.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-slate-600">No tutors found. Try adjusting your filters.</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearch("");
                  setCategoryId("");
                  setSubjectId("");
                  setMinRate("");
                  setMaxRate("");
                  setMinRating("");
                  setSort("rating_desc");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {tutors.map((tutor) => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="flex items-center px-4 text-sm text-slate-600">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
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
