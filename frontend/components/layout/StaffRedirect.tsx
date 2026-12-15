"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

/** Admin & Pelaksana hanya boleh melihat dashboard, bukan halaman publik. */
export default function StaffRedirect({ children }: { children: ReactNode }) {
  const { user, ready, hasRole } = useAuth();
  const router = useRouter();
  const isStaff = ready && !!user && (hasRole("ADMIN") || hasRole("PELAKSANA"));

  useEffect(() => {
    if (isStaff) router.replace("/dashboard");
  }, [isStaff, router]);

  if (isStaff) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500" role="status">
        Mengalihkan ke dashboard...
      </div>
    );
  }

  return <>{children}</>;
}
