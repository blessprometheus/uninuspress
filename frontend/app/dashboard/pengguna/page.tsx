"use client";

import { redirect } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError, firstError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface Account {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  roles: string[];
  is_active: boolean;
}
interface ListRes {
  data: Account[];
  meta: { current_page: number; last_page: number; total: number };
}

const ROLES = [
  { value: "", label: "Semua" },
  { value: "USER", label: "Penulis" },
  { value: "PELAKSANA", label: "Pelaksana" },
  { value: "ADMIN", label: "Admin" },
];
const ROLE_LABEL: Record<string, string> = { USER: "Penulis", PELAKSANA: "Pelaksana", ADMIN: "Admin" };

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus focus-visible:ring-offset-2";
const INPUT = `min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3 text-sm ${FOCUS}`;
const BTN = `inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-60 ${FOCUS}`;
const BTN_SM = `inline-flex min-h-[44px] items-center rounded-full border px-4 text-xs font-semibold transition-colors disabled:opacity-60 ${FOCUS}`;

export default function PenggunaPage() {
  const { token, user, ready, hasRole } = useAuth();
  const isAdmin = hasRole("ADMIN");

  const [items, setItems] = useState<Account[]>([]);
  const [meta, setMeta] = useState<ListRes["meta"] | null>(null);
  const [role, setRole] = useState("");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [edit, setEdit] = useState<Account | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const p = new URLSearchParams({ page: String(page) });
    if (role) p.set("role", role);
    if (q) p.set("q", q);
    try {
      const res = await api<ListRes>(`/admin/users?${p}`, { token });
      setItems(res.data);
      setMeta(res.meta);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : "Gagal memuat pengguna." });
    } finally {
      setLoading(false);
    }
  }, [token, page, role, q]);

  useEffect(() => {
    if (ready && isAdmin) load();
  }, [ready, isAdmin, load]);

  if (ready && !isAdmin) redirect("/dashboard");

  async function act(fn: () => Promise<unknown>, okText: string) {
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: okText });
      await load();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? firstError(e.errors, e.message) : "Aksi gagal." });
    }
  }

  function toggle(a: Account) {
    act(
      () => api(`/admin/users/${a.id}`, { method: "PATCH", token, body: { is_active: !a.is_active } }),
      a.is_active ? "Akun dinonaktifkan." : "Akun diaktifkan.",
    );
  }

  function remove(a: Account) {
    const warn =
      `Hapus akun "${a.name}" (${a.email}) PERMANEN?\n\n` +
      `Semua pengajuan, dokumen, dan riwayat milik akun ini ikut terhapus dan tidak bisa dikembalikan.`;
    if (!confirm(warn)) return;
    act(() => api(`/admin/users/${a.id}`, { method: "DELETE", token }), "Akun dihapus permanen.");
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-ink">Manajemen Pengguna</h2>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v);
            setEdit(null);
          }}
          className={`${BTN} bg-uninus text-white hover:bg-uninus-dark`}
        >
          {showForm ? "Tutup" : "+ Tambah Akun"}
        </button>
      </div>

      {msg && (
        <p
          role="alert"
          className={`mb-4 rounded-lg px-4 py-3 text-sm font-medium ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </p>
      )}

      {showForm && (
        <AccountForm
          token={token}
          onDone={(t) => {
            setShowForm(false);
            setMsg({ ok: true, text: t });
            load();
          }}
        />
      )}
      {edit && (
        <AccountForm
          key={edit.id}
          token={token}
          account={edit}
          onCancel={() => setEdit(null)}
          onDone={(t) => {
            setEdit(null);
            setMsg({ ok: true, text: t });
            load();
          }}
        />
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter role">
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            role="tab"
            aria-selected={role === r.value}
            onClick={() => {
              setRole(r.value);
              setPage(1);
            }}
            className={`${BTN_SM} ${role === r.value ? "border-uninus bg-uninus text-white" : "border-gray-300 bg-white text-gray-700 hover:border-uninus"}`}
          >
            {r.label}
          </button>
        ))}
        <form
          className="ml-auto flex gap-2"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            setQ(qInput.trim());
            setPage(1);
          }}
        >
          <label htmlFor="cari-user" className="sr-only">Cari nama atau email</label>
          <input id="cari-user" type="search" value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Cari nama / email…" className={`${INPUT} w-56`} />
          <button type="submit" className={`${BTN} border border-uninus text-uninus hover:bg-uninus hover:text-white`}>Cari</button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-uninus-soft/60 text-xs uppercase tracking-wide text-gray-600">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Memuat…</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Tidak ada akun.</td></tr>
            ) : (
              items.map((a) => {
                const self = a.id === user?.id;
                return (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{a.name}{self && <span className="ml-2 text-xs font-normal text-gray-400">(Anda)</span>}</p>
                      <p className="text-xs text-gray-500">{a.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {a.roles.map((r) => (
                        <span key={r} className="mr-1 rounded-full bg-uninus-soft px-2.5 py-0.5 text-xs font-semibold text-uninus-dark">{ROLE_LABEL[r] ?? r}</span>
                      ))}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}>
                        {a.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button type="button" onClick={() => { setEdit(a); setShowForm(false); }} className={`${BTN_SM} border-gray-300 text-gray-700 hover:border-uninus`}>Ubah</button>
                        {!self && (
                          <>
                            <button type="button" onClick={() => toggle(a)} className={`${BTN_SM} border-gray-300 text-gray-700 hover:border-uninus`}>
                              {a.is_active ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                            <button type="button" onClick={() => remove(a)} className={`${BTN_SM} border-red-300 text-red-600 hover:bg-red-50`}>Hapus</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.last_page > 1 && (
        <nav className="mt-4 flex items-center justify-between text-xs text-gray-500" aria-label="Halaman pengguna">
          <span>Halaman {meta.current_page} dari {meta.last_page} · {meta.total} akun</span>
          <span className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${BTN_SM} border-gray-300`}>Sebelumnya</button>
            <button type="button" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className={`${BTN_SM} border-gray-300`}>Berikutnya</button>
          </span>
        </nav>
      )}
    </section>
  );
}

function AccountForm({
  token,
  account,
  onDone,
  onCancel,
}: {
  token: string | null;
  account?: Account;
  onDone: (text: string) => void;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(account?.name ?? "");
  const [email, setEmail] = useState(account?.email ?? "");
  const [phone, setPhone] = useState(account?.phone ?? "");
  const [role, setRole] = useState("PELAKSANA");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (account) {
        const body: Record<string, unknown> = { name: name.trim(), email: email.trim(), phone: phone.trim() || null };
        if (password) body.password = password;
        await api(`/admin/users/${account.id}`, { method: "PATCH", token, body });
        onDone("Akun diperbarui.");
      } else {
        await api("/admin/users", { method: "POST", token, body: { name: name.trim(), email: email.trim(), phone: phone.trim() || null, role, password } });
        onDone("Akun berhasil dibuat.");
      }
    } catch (err) {
      setError(err instanceof ApiError ? firstError(err.errors, err.message) : "Gagal menyimpan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:grid-cols-2">
      <h3 className="font-display text-lg font-semibold text-ink sm:col-span-2">{account ? `Ubah akun: ${account.name}` : "Tambah akun baru"}</h3>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div>
        <label htmlFor="f-name" className="mb-1 block text-xs font-semibold text-gray-700">Nama</label>
        <input id="f-name" required value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
      </div>
      <div>
        <label htmlFor="f-email" className="mb-1 block text-xs font-semibold text-gray-700">Email</label>
        <input id="f-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
      </div>
      <div>
        <label htmlFor="f-phone" className="mb-1 block text-xs font-semibold text-gray-700">Telepon (opsional)</label>
        <input id="f-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT} />
      </div>
      {!account && (
        <div>
          <label htmlFor="f-role" className="mb-1 block text-xs font-semibold text-gray-700">Role</label>
          <select id="f-role" value={role} onChange={(e) => setRole(e.target.value)} className={INPUT}>
            <option value="PELAKSANA">Pelaksana</option>
            <option value="USER">Penulis (User)</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      )}
      <div className="sm:col-span-2">
        <label htmlFor="f-pass" className="mb-1 block text-xs font-semibold text-gray-700">
          {account ? "Password baru (kosongkan jika tidak diubah)" : "Password"}
        </label>
        <input
          id="f-pass"
          type="password"
          autoComplete="new-password"
          required={!account}
          minLength={10}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min. 10 karakter, huruf + angka"
          className={INPUT}
        />
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={busy} className={`${BTN} bg-uninus text-white hover:bg-uninus-dark`}>{busy ? "Menyimpan…" : "Simpan"}</button>
        {onCancel && <button type="button" onClick={onCancel} className={`${BTN} border border-gray-300 text-gray-700`}>Batal</button>}
      </div>
    </form>
  );
}
