"use client";

import { redirect } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError, firstError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_CONTENT, type ContentKey } from "@/lib/siteContent";

type FieldKind = "text" | "textarea" | "lines" | "bool";
interface Field { name: string; label: string; kind: FieldKind; hint?: string }
interface Section {
  key: ContentKey;
  group: string;
  label: string;
  note?: string;
  /** object = satu blok; list = daftar item berfield; strings = daftar teks */
  shape: "object" | "list" | "strings";
  fields?: Field[];
  itemLabel?: string;
}

const SECTIONS: Section[] = [
  { key: "home.hero", group: "Beranda", label: "Bagian Atas (Hero)", shape: "object", fields: [
    { name: "eyebrow", label: "Teks kecil di atas", kind: "text" },
    { name: "title1", label: "Judul baris 1", kind: "text" },
    { name: "title2", label: "Judul baris 2 (berwarna kuning)", kind: "text" },
    { name: "body", label: "Paragraf pengantar", kind: "textarea" },
  ] },
  { key: "home.services", group: "Beranda", label: "Layanan Kami", note: "Ikon mengikuti urutan item.", shape: "list", itemLabel: "layanan", fields: [
    { name: "title", label: "Judul", kind: "text" }, { name: "desc", label: "Deskripsi", kind: "textarea" } ] },
  { key: "home.benefits", group: "Beranda", label: "Keunggulan", shape: "list", itemLabel: "keunggulan", fields: [
    { name: "title", label: "Judul", kind: "text" }, { name: "desc", label: "Deskripsi", kind: "textarea" } ] },
  { key: "home.steps", group: "Beranda", label: "Alur Penerbitan Singkat", shape: "list", itemLabel: "tahap", fields: [
    { name: "no", label: "Nomor", kind: "text" }, { name: "title", label: "Judul", kind: "text" }, { name: "desc", label: "Deskripsi", kind: "textarea" } ] },
  { key: "home.stats", group: "Beranda", label: "Angka Statistik", shape: "list", itemLabel: "angka", fields: [
    { name: "value", label: "Nilai (mis. 500+)", kind: "text" }, { name: "label", label: "Keterangan", kind: "text" } ] },
  { key: "packages", group: "Beranda", label: "Paket Penerbitan", shape: "list", itemLabel: "paket", fields: [
    { name: "name", label: "Nama paket", kind: "text" }, { name: "note", label: "Keterangan singkat", kind: "text" },
    { name: "features", label: "Fitur", kind: "lines", hint: "Satu fitur per baris" },
    { name: "highlight", label: "Tandai sebagai paket unggulan", kind: "bool" } ] },
  { key: "about.paragraphs", group: "Tentang", label: "Profil UNINUS Press", shape: "strings", itemLabel: "paragraf" },
  { key: "about.pillars", group: "Tentang", label: "Visi, Misi, Nilai", shape: "list", itemLabel: "butir", fields: [
    { name: "title", label: "Judul", kind: "text" }, { name: "desc", label: "Isi", kind: "textarea" } ] },
  { key: "about.team", group: "Tentang", label: "Tim Redaksi", note: "Inisial avatar dibuat otomatis dari nama.", shape: "list", itemLabel: "anggota", fields: [
    { name: "name", label: "Nama lengkap", kind: "text" }, { name: "role", label: "Jabatan", kind: "text" } ] },
  { key: "layanan.steps", group: "Layanan", label: "Tahapan Penerbitan", shape: "list", itemLabel: "tahap", fields: [
    { name: "no", label: "Nomor", kind: "text" }, { name: "title", label: "Judul", kind: "text" }, { name: "desc", label: "Deskripsi", kind: "textarea" } ] },
  { key: "layanan.requirements", group: "Layanan", label: "Dokumen yang Diperlukan", shape: "list", itemLabel: "dokumen", fields: [
    { name: "label", label: "Nama dokumen", kind: "text" }, { name: "note", label: "Ketentuan", kind: "text" } ] },
  { key: "layanan.details", group: "Layanan", label: "Rincian Layanan", note: "Ikon mengikuti urutan item.", shape: "list", itemLabel: "layanan", fields: [
    { name: "title", label: "Judul", kind: "text" }, { name: "desc", label: "Deskripsi", kind: "textarea" } ] },
  { key: "contact.items", group: "Kontak", label: "Informasi Kontak", shape: "list", itemLabel: "kontak", fields: [
    { name: "label", label: "Label", kind: "text" }, { name: "value", label: "Isi", kind: "text" } ] },
];

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus focus-visible:ring-offset-2";
const INPUT = `w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm ${FOCUS}`;
const BTN = `inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-60 ${FOCUS}`;
const BTN_SM = `inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-40 ${FOCUS}`;

type Item = Record<string, unknown>;

/** Buang baris kosong pada daftar teks & rapikan spasi sebelum disimpan. */
function clean(v: unknown): unknown {
  if (Array.isArray(v)) {
    const arr = v.map(clean);
    return arr.every((x) => typeof x === "string") ? (arr as string[]).filter((x) => x.trim() !== "") : arr;
  }
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]));
  return typeof v === "string" ? v.trim() : v;
}

function emptyItem(fields: Field[]): Item {
  return Object.fromEntries(fields.map((f) => [f.name, f.kind === "bool" ? false : f.kind === "lines" ? [] : ""]));
}

export default function KontenPage() {
  const { token, ready, hasRole } = useAuth();
  const isAdmin = hasRole("ADMIN");
  const [stored, setStored] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api<{ data: Record<string, unknown> }>("/admin/content", { token });
      setStored(res.data ?? {});
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal memuat konten.");
    }
  }, [token]);

  useEffect(() => {
    if (ready && isAdmin) load();
  }, [ready, isAdmin, load]);

  if (ready && !isAdmin) redirect("/dashboard");

  const groups = Array.from(new Set(SECTIONS.map((s) => s.group)));

  return (
    <section>
      <h2 className="font-display text-xl font-semibold text-ink">Konten Situs</h2>
      <p className="mt-1 mb-6 text-sm text-gray-600">
        Ubah teks halaman publik. Perubahan tampil di situs dalam ±1 menit. Gunakan teks biasa (tanpa HTML).
      </p>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      {stored === null && !error && <p className="text-sm text-gray-500">Memuat…</p>}
      {stored !== null &&
        groups.map((g) => (
          <div key={g} className="mb-8">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Halaman {g}</h3>
            <div className="space-y-3">
              {SECTIONS.filter((s) => s.group === g).map((s) => (
                <SectionEditor key={s.key} section={s} token={token} custom={stored[s.key]} onChanged={load} />
              ))}
            </div>
          </div>
        ))}
    </section>
  );
}

function SectionEditor({ section, token, custom, onChanged }: { section: Section; token: string | null; custom: unknown; onChanged: () => void }) {
  const base = (custom ?? DEFAULT_CONTENT[section.key]) as unknown;
  const [value, setValue] = useState<unknown>(() => structuredClone(base));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const isCustom = custom !== undefined;

  useEffect(() => {
    setValue(structuredClone((custom ?? DEFAULT_CONTENT[section.key]) as unknown));
  }, [custom, section.key]);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await api(`/admin/content/${section.key}`, { method: "PUT", token, body: { value: clean(value) } });
      setMsg({ ok: true, text: "Tersimpan." });
      onChanged();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? firstError(e.errors, e.message) : "Gagal menyimpan." });
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (!confirm("Kembalikan bagian ini ke teks bawaan? Perubahan Anda akan hilang.")) return;
    setBusy(true);
    setMsg(null);
    try {
      await api(`/admin/content/${section.key}`, { method: "DELETE", token });
      setMsg({ ok: true, text: "Dikembalikan ke teks bawaan." });
      onChanged();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : "Gagal mereset." });
    } finally {
      setBusy(false);
    }
  }

  const list = (Array.isArray(value) ? value : []) as unknown[];
  const setList = (next: unknown[]) => setValue(next);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = [...list];
    [n[i], n[j]] = [n[j], n[i]];
    setList(n);
  };

  return (
    <details className="group rounded-2xl border border-ink/10 bg-white shadow-sm">
      <summary className={`flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 ${FOCUS}`}>
        <span>
          <span className="font-semibold text-ink">{section.label}</span>
          {isCustom && <span className="ml-2 rounded-full bg-uninus-soft px-2 py-0.5 text-[11px] font-semibold text-uninus-dark">Sudah diubah</span>}
        </span>
        <span aria-hidden className="text-gray-400 transition-transform group-open:rotate-180">▾</span>
      </summary>

      <div className="space-y-4 border-t border-gray-100 px-5 py-5">
        {section.note && <p className="text-xs text-gray-500">{section.note}</p>}

        {section.shape === "object" && (
          <div className="space-y-3">
            {section.fields!.map((f) => (
              <FieldInput key={f.name} f={f} v={(value as Item)[f.name]} onChange={(v) => setValue({ ...(value as Item), [f.name]: v })} id={`${section.key}-${f.name}`} />
            ))}
          </div>
        )}

        {section.shape === "strings" &&
          list.map((t, i) => (
            <div key={i} className="rounded-xl border border-gray-200 p-3">
              <ItemBar i={i} n={list.length} label={`${section.itemLabel} ${i + 1}`} move={move} remove={() => setList(list.filter((_, k) => k !== i))} />
              <label htmlFor={`${section.key}-${i}`} className="sr-only">{section.itemLabel} {i + 1}</label>
              <textarea id={`${section.key}-${i}`} rows={4} className={INPUT} value={String(t ?? "")} onChange={(e) => setList(list.map((x, k) => (k === i ? e.target.value : x)))} />
            </div>
          ))}

        {section.shape === "list" &&
          list.map((it, i) => (
            <div key={i} className="rounded-xl border border-gray-200 p-3">
              <ItemBar i={i} n={list.length} label={`${section.itemLabel} ${i + 1}`} move={move} remove={() => setList(list.filter((_, k) => k !== i))} />
              <div className="space-y-3">
                {section.fields!.map((f) => (
                  <FieldInput key={f.name} f={f} v={(it as Item)[f.name]} id={`${section.key}-${i}-${f.name}`}
                    onChange={(v) => setList(list.map((x, k) => (k === i ? { ...(x as Item), [f.name]: v } : x)))} />
                ))}
              </div>
            </div>
          ))}

        {section.shape !== "object" && (
          <button type="button" className={`${BTN} border border-dashed border-uninus text-uninus hover:bg-uninus-soft`}
            onClick={() => setList([...list, section.shape === "strings" ? "" : emptyItem(section.fields!)])}>
            + Tambah {section.itemLabel}
          </button>
        )}

        {msg && <p role="alert" className={`rounded-lg px-3 py-2 text-sm font-medium ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}

        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={save} className={`${BTN} bg-uninus text-white hover:bg-uninus-dark`}>{busy ? "Menyimpan…" : "Simpan"}</button>
          {isCustom && <button type="button" disabled={busy} onClick={reset} className={`${BTN} border border-gray-300 text-gray-700 hover:border-red-300 hover:text-red-600`}>Kembalikan ke bawaan</button>}
        </div>
      </div>
    </details>
  );
}

function ItemBar({ i, n, label, move, remove }: { i: number; n: number; label: string; move: (i: number, d: number) => void; remove: () => void }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <span className="text-xs font-bold uppercase tracking-wide text-gray-500">{label}</span>
      <span className="flex gap-1">
        <button type="button" aria-label={`Naikkan ${label}`} disabled={i === 0} onClick={() => move(i, -1)} className={`${BTN_SM} border-gray-300 text-gray-600`}>↑</button>
        <button type="button" aria-label={`Turunkan ${label}`} disabled={i === n - 1} onClick={() => move(i, 1)} className={`${BTN_SM} border-gray-300 text-gray-600`}>↓</button>
        <button type="button" aria-label={`Hapus ${label}`} onClick={remove} className={`${BTN_SM} border-red-300 text-red-600 hover:bg-red-50`}>Hapus</button>
      </span>
    </div>
  );
}

function FieldInput({ f, v, onChange, id }: { f: Field; v: unknown; onChange: (v: unknown) => void; id: string }) {
  if (f.kind === "bool") {
    return (
      <label htmlFor={id} className="flex min-h-[44px] items-center gap-2 text-sm text-gray-700">
        <input id={id} type="checkbox" checked={!!v} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
        {f.label}
      </label>
    );
  }
  const text = f.kind === "lines" ? (Array.isArray(v) ? (v as string[]).join("\n") : "") : String(v ?? "");
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-gray-700">
        {f.label}
        {f.hint && <span className="ml-1 font-normal text-gray-400">— {f.hint}</span>}
      </label>
      {f.kind === "text" ? (
        <input id={id} className={INPUT} value={text} maxLength={500} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <textarea id={id} rows={f.kind === "lines" ? 5 : 3} className={INPUT} value={text}
          onChange={(e) => onChange(f.kind === "lines" ? e.target.value.split("\n") : e.target.value)} />
      )}
    </div>
  );
}
