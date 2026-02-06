"use client";

import Link from "next/link";
import { Search, ArrowRight, Star, Users, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900/30 px-4 py-24 md:py-32">
        <div className="container relative mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl">
            Connect with Expert Tutors,
            <br />
            <span className="bg-gradient-to-r from-amber-400 to-amber-500 bg-clip-text text-transparent">
              Learn Anything
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            SkillBridge connects you with the best tutors. Book sessions
            instantly, learn at your pace, and achieve your goals.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="gap-2 text-lg" asChild>
              <Link href="/tutors">
                <Search className="h-5 w-5" />
                Find Tutors
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-slate-400 text-white hover:bg-slate-700"
              asChild
            >
              <Link href="/register">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-white py-12">
        <div className="container mx-auto grid grid-cols-2 gap-8 md:grid-cols-4">
          <Stat icon={<Users />} value="100+" label="Expert Tutors" />
          <Stat icon={<BookOpen />} value="50+" label="Subjects" />
          <Stat icon={<Star />} value="4.9" label="Avg Rating" />
          <Stat value="24/7" label="Book Anytime" />
        </div>
      </section>

      {/* Featured Tutors */}
     

      {/* CTA */}
      <section className="bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-16">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold text-white">
            Ready to start learning?
          </h2>
          <p className="mt-4 text-amber-100">
            Join thousands of students who are already achieving their goals.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              variant="secondary"
              size="lg"
              className="bg-white text-amber-600"
              asChild
            >
              <Link href="/register">Create Account</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white/10"
              asChild
            >
              <Link href="/tutors">Browse Tutors</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================
   Small helper
========================= */

function Stat({
  icon,
  value,
  label,
}: {
  icon?: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      {icon && <div className="h-10 w-10 text-amber-500">{icon}</div>}
      <span className="mt-2 text-2xl font-bold">{value}</span>
      <span className="text-sm text-slate-600">{label}</span>
    </div>
  );
}
