"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { categoriesApi } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const { data: categoriesRes, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.getAll(true),
  });

  const createCategory = useMutation({
    mutationFn: () =>
      categoriesApi.create({
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, "-"),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setShowForm(false);
      setName("");
      setSlug("");
    },
  });

  const updateCategory = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      categoriesApi.update(id, {
        name: name || undefined,
        slug: slug || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setEditingId(null);
      setName("");
      setSlug("");
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const categories = Array.isArray(categoriesRes)
    ? categoriesRes
    : (categoriesRes as { data?: unknown[] })?.data ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Categories</h1>
      <p className="mt-1 text-slate-600">Manage subject categories</p>

      <div className="mt-8 flex justify-end">
        <Button
          onClick={() => {
            setShowForm(true);
            setEditingId(null);
            setName("");
            setSlug("");
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add category
        </Button>
      </div>

      {showForm && (
        <Card className="mt-6">
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold">New category</h3>
            <div className="mt-4 flex flex-wrap gap-4">
              <Input
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. STEM"
              />
              <Input
                label="Slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. stem"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => createCategory.mutate()}
                isLoading={createCategory.isPending}
              >
                Create
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setShowForm(false);
                  setName("");
                  setSlug("");
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mt-6 overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
            </div>
          ) : (categories as unknown[]).length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              No categories. Add one above.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {(categories as Array<{ id: string; name: string; slug: string }>).map(
                (c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/50"
                  >
                    {editingId === c.id ? (
                      <div className="flex flex-1 items-center gap-4">
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="rounded-xl border-2 border-slate-200 px-4 py-2 focus:border-amber-400 focus:outline-none"
                          placeholder="Name"
                        />
                        <input
                          value={slug}
                          onChange={(e) => setSlug(e.target.value)}
                          className="rounded-xl border-2 border-slate-200 px-4 py-2 focus:border-amber-400 focus:outline-none"
                          placeholder="Slug"
                        />
                        <Button
                          size="sm"
                          onClick={() =>
                            updateCategory.mutate({ id: c.id })
                          }
                          isLoading={updateCategory.isPending}
                        >
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingId(null);
                            setName("");
                            setSlug("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="font-medium text-slate-900">{c.name}</p>
                          <p className="text-sm text-slate-500">{c.slug}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingId(c.id);
                              setName(c.name);
                              setSlug(c.slug);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCategory.mutate(c.id)}
                            disabled={deleteCategory.isPending}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
