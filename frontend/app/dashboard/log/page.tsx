"use client";

import { redirect } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface Log {
  id: number;
  action: string;
  actor: { name: string; email: string } | null;
  target_type: string | null;
  target_id: string | null;
  meta: Record<string, unknown> | null;
  ip: string | null;
  created_at: string;
}

const ACTION_LABEL: Record<string, string> = {
  "user.create": "Tambah akun",
  "user.update": "Ubah akun",
  "user.delete": "Hapus akun",
  "content.update": "Ubah konten situs",
  "content.reset": "Reset konten situs",
};

const FILTERS = [
  { value: "", label: "Semua" },
  { value: "user", label: "Akun" },
  { value: "content", label: "Konten" },
];

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus focus-visible:ring-offset-2";
const BTN = `inline-flex min-h-[44px] items-center rounded-full border px-4 text-xs font-semibold ${FOCUS} disabled:opacity-50`;

function fmt(iso: string) {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

function detail(l: Log): string {
  const m = l.meta ?? {};
  const parts: string[] = [];
  if (l.target_type === "user") parts.push(`akun #${l.target_id}`);
  if (typeof m.email === "string") parts.push(m.email);
  if (typeof m.role === "string") parts.push(`role ${m.role}`);
  if (Array.isArray(m.fields)) parts.push(`field: ${(m.fields as string[]).join(", ")}`);
  if (typeof m.submissions_deleted === "number") parts.push(`${m.submissions_deleted} pengajuan ikut terhapus`);
  if (l.target_type === "site_content") parts.push(`bagian ${l.target_id}`);
  return parts.join(" · ");
}

export default function LogPage() {
  const { token, ready, hasRole } = useAuth();
  const isAdmin = hasRole("ADMIN");
  const [logs, setLogs] = useState<Log[]>([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [last, setLast] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !isAdmin || !token) return;
    setLoading(true);
    const p = new URLSearchParams({ page: String(page) });
    if (filter) p.set("action", filter);
    api<{ data: Log[]; meta: { last_page: number } }>(`/admin/audit-logs?${p}`, { token })
      .then((r) => {
        setLogs(r.data);
        setLast(r.meta.last_page);
        setError(null);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Gagal memuat log."))
      .finally(() => setLoading(false));
  }, [ready, isAdmin, token, page, filter]);

  if (ready && !isAdmin) redirect("/dashboard");

  return (
    <section>
      <h2 className="font-display text-xl font-semibold text-ink">Log Aktivitas</h2>
      <p className="mt-1 mb-4 text-sm text-gray-600">Catatan aksi administratif: siapa melakukan apa dan kapan.</p>

      <div className="mb-4 flex gap-2" role="tablist" aria-label="Filter log">
        {FILTERS.map((f) => (
          <button key={f.value} type="button" role="tab" aria-selected={filter === f.value}
            onClick={() => { setFilter(f.value); setPage(1); }}
            className={`${BTN} ${filter === f.value ? "border-uninus bg-uninus text-white" : "border-gray-300 bg-white text-gray-700"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-uninus-soft/60 text-xs uppercase tracking-wide text-gray-600">
            <tr><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Pelaku</th><th className="px-4 py-3">Aksi</th><th className="px-4 py-3">Rincian</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Memuat…</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Belum ada aktivitas tercatat.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">{fmt(l.created_at)}</td>
                  <td className="px-4 py-3"><p className="font-semibold text-ink">{l.actor?.name ?? "(akun dihapus)"}</p><p className="text-xs text-gray-500">{l.ip}</p></td>
                  <td className="px-4 py-3"><span className="rounded-full bg-uninus-soft px-2.5 py-0.5 text-xs font-semibold text-uninus-dark">{ACTION_LABEL[l.action] ?? l.action}</span></td>
                  <td className="px-4 py-3 text-gray-700">{detail(l)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {last > 1 && (
        <nav className="mt-4 flex items-center justify-between text-xs text-gray-500" aria-label="Halaman log">
          <span>Halaman {page} dari {last}</span>
          <span className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${BTN} border-gray-300`}>Sebelumnya</button>
            <button type="button" disabled={page >= last} onClick={() => setPage((p) => p + 1)} className={`${BTN} border-gray-300`}>Berikutnya</button>
          </span>
        </nav>
      )}
    </section>
  );
}
