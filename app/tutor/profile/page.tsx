"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profilesApi, subjectsApi } from "@/lib/services";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const schema = z.object({
  bio: z.string().optional(),
  headline: z.string().optional(),
  profileImage: z.string().url("Invalid URL").optional().or(z.literal("")),
  qualifications: z.string().optional(),
  experience: z.number().min(0).optional(),
  hourlyRate: z.number().min(0).optional(),
});

type FormData = z.infer<typeof schema>;

export default function TutorProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profileRes, isLoading } = useQuery({
    queryKey: ["profile-me"],
    queryFn: () => profilesApi.getMe(),
    enabled: !!user,
  });

  const { data: subjectsRes } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => subjectsApi.getAll(),
  });

  const profile = (profileRes as { data?: unknown })?.data as {
    tutorProfile?: {
      id: string;
      bio?: string;
      headline?: string;
      profileImage?: string;
      qualifications?: string;
      experience?: number;
      hourlyRate?: number;
      tutorCategories?: Array<{ subject?: { id: string; name: string } }>;
    };
  } | undefined;
  const tutorProfile = profile?.tutorProfile as {
    id: string;
    bio?: string;
    headline?: string;
    profileImage?: string;
    qualifications?: string;
    experience?: number;
    hourlyRate?: number;
    tutorCategories?: Array<{ subject?: { id: string; name: string } }>;
  } | undefined;

  const subjects = (subjectsRes as { subjects?: Array<{ id: string; name: string }> })?.subjects ?? [];
  const assignedSubjectIds = new Set(
    tutorProfile?.tutorCategories?.map((tc) => tc.subject?.id).filter(Boolean) ?? []
  );

  const updateProfile = useMutation({
    mutationFn: (data: FormData) =>
      profilesApi.updateProfile({
        bio: data.bio,
        headline: data.headline,
        profileImage: data.profileImage || undefined,
        qualifications: data.qualifications,
        experience: data.experience,
        hourlyRate: data.hourlyRate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile-me"] });
    },
  });

  const assignSubject = useMutation({
    mutationFn: ({ subjectId }: { subjectId: string }) =>
      subjectsApi.assign(tutorProfile!.id, subjectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile-me"] });
    },
  });

  const removeSubject = useMutation({
    mutationFn: ({ subjectId }: { subjectId: string }) =>
      subjectsApi.remove(tutorProfile!.id, subjectId),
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
    values: tutorProfile
      ? {
          bio: tutorProfile.bio ?? "",
          headline: tutorProfile.headline ?? "",
          profileImage: tutorProfile.profileImage ?? "",
          qualifications: tutorProfile.qualifications ?? "",
          experience: (tutorProfile.experience ?? 0) as number,
          hourlyRate: (tutorProfile.hourlyRate ?? 0) as number,
        }
      : undefined,
    defaultValues: {
      bio: "",
      headline: "",
      profileImage: "",
      qualifications: "",
      experience: 0,
      hourlyRate: 0,
    },
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Tutor Profile</h1>
      <p className="mt-1 text-slate-600">Update your tutoring profile</p>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-lg font-semibold">Profile details</h2>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) => updateProfile.mutate(data))}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Name
              </label>
              <p className="mt-1 text-slate-900">{user?.name}</p>
            </div>
            <Input
              label="Headline"
              placeholder="e.g. Math tutor with 10 years experience"
              {...register("headline")}
            />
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
                placeholder="Tell students about your teaching style..."
              />
            </div>
            <Input
              label="Qualifications"
              placeholder="e.g. PhD in Mathematics, Teaching Certificate"
              {...register("qualifications")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Years of experience"
                type="number"
                min={0}
                {...register("experience")}
              />
              <Input
                label="Hourly rate ($)"
                type="number"
                min={0}
                step={5}
                {...register("hourlyRate")}
              />
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-slate-700">
                Subjects
              </h3>
              <div className="flex flex-wrap gap-2">
                {tutorProfile?.tutorCategories?.map((tc) => (
                  <span
                    key={tc.subject?.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800"
                  >
                    {tc.subject?.name}
                    <button
                      type="button"
                      onClick={() =>
                        removeSubject.mutate({
                          subjectId: tc.subject!.id,
                        })
                      }
                      className="ml-1 rounded hover:bg-amber-200"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {subjects
                  .filter((s) => !assignedSubjectIds.has(s.id))
                  .map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        assignSubject.mutate({ subjectId: s.id })
                      }
                      className="rounded-lg border-2 border-dashed border-slate-300 px-3 py-1 text-sm text-slate-600 hover:border-amber-400 hover:text-amber-700"
                    >
                      + {s.name}
                    </button>
                  ))}
              </div>
            </div>

            <Button type="submit" isLoading={updateProfile.isPending}>
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
