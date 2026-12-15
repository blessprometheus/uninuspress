"use client";

import { redirect } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Pelaksana } from "@/lib/types";
import CreatePelaksanaForm from "@/components/dashboard/CreatePelaksanaForm";

export default function PelaksanaPage() {
  const { token, ready, hasRole } = useAuth();
  const [pelaksana, setPelaksana] = useState<Pelaksana[]>([]);
  const isAdmin = hasRole("ADMIN");

  const load = useCallback(() => {
    if (!token) return;
    api<{ data: Pelaksana[] }>("/admin/pelaksana", { token })
      .then((res) => setPelaksana(res.data))
      .catch(() => undefined);
  }, [token]);

  useEffect(() => {
    if (ready && isAdmin) load();
  }, [ready, isAdmin, load]);

  if (ready && !isAdmin) redirect("/dashboard");

  return (
    <section>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">Manajemen Pelaksana</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <CreatePelaksanaForm token={token ?? ""} onDone={load} />
        <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
          <h3 className="font-display text-lg font-semibold text-ink">Daftar Pelaksana</h3>
          {pelaksana.length === 0 ? (
            <p className="mt-2 text-xs text-gray-500">Belum ada pelaksana.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pelaksana.map((p) => (
                <li key={p.id} className="text-sm text-gray-700">
                  <span className="font-semibold">{p.name}</span> <span className="text-gray-500">({p.email})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
