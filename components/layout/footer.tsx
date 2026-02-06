import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 text-white">
              <GraduationCap className="h-4 w-4" />
            </span>
            SkillBridge
          </Link>
          <div className="flex gap-8 text-sm text-slate-600">
            <Link href="/tutors" className="hover:text-amber-600 transition-colors">
              Find Tutors
            </Link>
            <Link href="/login" className="hover:text-amber-600 transition-colors">
              Log in
            </Link>
            <Link href="/register" className="hover:text-amber-600 transition-colors">
              Register
            </Link>
          </div>
        </div>
        <p className="mt-8 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} SkillBridge. Connect with Expert Tutors, Learn Anything.
        </p>
      </div>
    </footer>
  );
}
