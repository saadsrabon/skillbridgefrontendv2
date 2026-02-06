import { TutorCard } from "@/components/tutor/tutor-card";
import { profilesApi } from "@/lib/services";
import type { User, TutorProfile } from "@/lib/types";
export default function FeaturedTeacher (){

    return(
         <section className="px-4 py-16 md:py-24">
                <div className="container mx-auto">
                  <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
                    <div>
                      <h2 className="text-3xl font-bold">Featured Tutors</h2>
                      <p className="mt-2 text-slate-600">
                        Top-rated tutors ready to help you learn
                      </p>
                    </div>
                    <Button asChild>
                      <Link href="/tutors">View All Tutors</Link>
                    </Button>
                  </div>
        
                  
                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {tutors
                        .filter((u) => u.role === "TUTOR")
                        .slice(0, 6)
                        .map((user) => (
                          <TutorCard
                            key={user.id}
                            user={user}
                            profile={user.profile as TutorProfile}
                          />
                        ))}
                    </div>
                
                </div>
              </section>
                )
}