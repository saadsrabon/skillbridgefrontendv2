"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profilesApi } from "@/lib/services";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const schema = z.object({
  bio: z.string().optional(),
  profileImage: z.string().url("Invalid URL").optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function StudentProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profileRes, isLoading } = useQuery({
    queryKey: ["profile-me"],
    queryFn: () => profilesApi.getMe(),
    enabled: !!user,
  });

  const profile = (profileRes as { data?: { bio?: string; profileImage?: string } })?.data;

  const updateProfile = useMutation({
    mutationFn: (data: FormData) =>
      profilesApi.updateProfile({
        bio: data.bio,
        profileImage: data.profileImage || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile-me"] });
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: profile
      ? { bio: profile.bio ?? "", profileImage: profile.profileImage ?? "" }
      : undefined,
    defaultValues: { bio: "", profileImage: "" },
  });

  if (isLoading) {
    return (
      <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
      <p className="mt-1 text-slate-600">Manage your account information</p>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-lg font-semibold">Profile details</h2>
          <p className="text-sm text-slate-600">
            Update your bio and profile image
          </p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) => updateProfile.mutate(data))}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Email
              </label>
              <p className="mt-1 text-slate-900">{user?.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Name
              </label>
              <p className="mt-1 text-slate-900">{user?.name}</p>
            </div>
            <Input
              label="Profile image URL"
              placeholder="https://..."
              error={errors.profileImage?.message}
              {...register("profileImage")}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Bio
              </label>
              <textarea
                {...register("bio")}
                rows={4}
                className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 focus:border-amber-400 focus:outline-none"
                placeholder="Tell us a bit about yourself..."
              />
            </div>
            <Button
              type="submit"
              isLoading={updateProfile.isPending}
            >
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
