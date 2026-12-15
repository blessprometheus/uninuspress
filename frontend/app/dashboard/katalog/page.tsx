"use client";

import { redirect } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BookManager from "@/components/dashboard/BookManager";

export default function KatalogPage() {
  const { token, ready, hasRole } = useAuth();
  if (ready && !hasRole("ADMIN")) redirect("/dashboard");
  return (
    <section>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">Katalog Buku</h2>
      <BookManager token={token ?? ""} />
    </section>
  );
}
