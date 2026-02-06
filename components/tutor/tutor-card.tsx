import Image from "next/image";
import Link from "next/link";
import { Star, DollarSign } from "lucide-react";
import type { User, TutorProfile } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

interface TutorCardProps {
  user: User;
  profile: TutorProfile;
}

export function TutorCard({ user, profile }: TutorCardProps) {
  const rating = profile.ratings ?? 0;
  const reviewCount = profile.reviewscount ?? 0;

  const subjects =
    profile.tutorSubjects
      ?.map((ts) => ts.subject?.name)
      .filter(Boolean) ?? [];

  return (
    <Link href={`/tutors/${profile.id}`}>
      <article className="group h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-amber-200 hover:shadow-xl">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-amber-500">
                  {user.name[0]}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold text-slate-900 transition-colors group-hover:text-amber-600">
                {user.name}
              </h3>

              {profile.headline && (
                <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">
                  {profile.headline}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 text-sm font-medium text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400" />
                  {rating.toFixed(1)}
                </span>

                {reviewCount > 0 && (
                  <span className="text-sm text-slate-500">
                    ({reviewCount} reviews)
                  </span>
                )}

                <span className="flex items-center gap-1 text-sm font-medium text-slate-700">
                  <DollarSign className="h-4 w-4" />
                  {formatPrice(profile.hourlyRate)}/hr
                </span>
              </div>
            </div>
          </div>

          {/* Subjects */}
          {subjects.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {subjects.slice(0, 4).map((name) => (
                <span
                  key={name}
                  className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800"
                >
                  {name}
                </span>
              ))}
            </div>
          )}

          <div className="flex-1" />

          {/* CTA */}
          <span className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-xl border-2 border-slate-200 text-sm font-medium text-slate-700 transition-colors group-hover:border-amber-200 group-hover:bg-amber-50 group-hover:text-amber-800">
            View Profile
          </span>
        </div>
      </article>
    </Link>
  );
}
