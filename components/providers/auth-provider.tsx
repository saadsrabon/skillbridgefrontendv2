"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { User } from "@/lib/types";

export type UserRole = "STUDENT" | "TUTOR" | "ADMIN";


export function getRedirectByRole(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/admin-dashboard";

    case "TUTOR":
      return "/tutor/dashboard";

    case "STUDENT":
      return "/dashboard";

    default:
      return "/login"; // fail-safe
  }
}

interface AuthContextValue {
  user: (User & { role?: UserRole }) | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<(User & { role?: UserRole }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const refetch = useCallback(async () => {
    try {
      const { data } = await authClient.getSession();
      setUser((data?.user ?? null) as (User & { role?: UserRole }) | null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      /* ignore */
    } finally {
      setUser(null);
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        refetch,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
   if (!user) {
  router.replace("/login");
  return;
}

if (allowedRoles && allowedRoles.length > 0) {
  if (!user.role) {
    router.replace("/login"); // or /403
    return;
  }

  if (!allowedRoles.includes(user.role)) {
    router.replace(getRedirectByRole(user.role));
    return;
  }
}

  }, [user, isLoading, allowedRoles, router]);

  return { user, isLoading };
}
