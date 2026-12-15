"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Stats {
  submissions: {
    total: number;
    perlu_tindakan_admin: number;
    menunggu_revisi_penulis: number;
    di_pelaksana: number;
    di_perpusnas: number;
    selesai: number;
    draft: number;
  };
  users: { penulis: number; pelaksana: number; admin: number };
  books: { total: number; tampil: number };
}

export default function AdminStats({ token, version }: { token: string; version: number }) {
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    if (!token) return;
    api<{ data: Stats }>("/admin/stats", { token })
      .then((r) => setS(r.data))
      .catch(() => setS(null));
  }, [token, version]);

  if (!s) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" role="status" aria-label="Memuat ringkasan">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    );
  }

  const cards: { label: string; value: number; hint: string; tone: string }[] = [
    { label: "Perlu tindakan Admin", value: s.submissions.perlu_tindakan_admin, hint: "Verifikasi, assign, Perpusnas", tone: "bg-amber-50 text-amber-800 border-amber-200" },
    { label: "Di Pelaksana", value: s.submissions.di_pelaksana, hint: "Review & layouting", tone: "bg-blue-50 text-blue-800 border-blue-200" },
    { label: "Menunggu revisi penulis", value: s.submissions.menunggu_revisi_penulis, hint: "Dikembalikan untuk perbaikan", tone: "bg-rose-50 text-rose-800 border-rose-200" },
    { label: "Di Perpusnas", value: s.submissions.di_perpusnas, hint: "Menunggu hasil ISBN", tone: "bg-purple-50 text-purple-800 border-purple-200" },
    { label: "Selesai", value: s.submissions.selesai, hint: `${s.submissions.total} total pengajuan`, tone: "bg-green-50 text-green-800 border-green-200" },
    { label: "Buku tampil di katalog", value: s.books.tampil, hint: `${s.books.total} buku tercatat`, tone: "bg-uninus-soft text-uninus-darker border-uninus/20" },
    { label: "Penulis", value: s.users.penulis, hint: "Akun terdaftar", tone: "bg-white text-ink border-ink/10" },
    { label: "Pelaksana", value: s.users.pelaksana, hint: `${s.users.admin} admin`, tone: "bg-white text-ink border-ink/10" },
  ];

  return (
    <section aria-label="Ringkasan" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-2xl border p-4 shadow-sm ${c.tone}`}>
          <p className="text-3xl font-bold tabular-nums">{c.value}</p>
          <p className="mt-1 text-sm font-semibold leading-tight">{c.label}</p>
          <p className="mt-0.5 text-xs opacity-70">{c.hint}</p>
        </div>
      ))}
    </section>
  );
}
