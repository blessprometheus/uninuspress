"use client";

import { useState, type FormEvent } from "react";
import { api, ApiError, firstError } from "@/lib/api";
import {
  COLLECTION_LABELS,
  DOC_META,
  DOC_TEMPLATES,
  USER_DOC_ORDER,
} from "@/lib/documents";
import type { SubmissionActionResponse } from "@/lib/types";

interface CreateSubmissionFormProps {
  token: string;
  onDone: () => void;
}

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const READER_GROUPS = [
  "Anak-anak",
  "Remaja",
  "Dewasa",
  "Umum",
  "Mahasiswa / Akademisi",
];

const BOOK_HEIGHTS = ["UNESCO (15,5 x 23 cm)", "A5 (14,8 x 21 cm)"];

const INPUT =
  "w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-uninus focus:ring-2 focus:ring-uninus/20";
const LABEL = "mb-1 block text-sm font-semibold text-gray-700";

type Files = Record<string, File | undefined>;

function fileProblem(key: string, file: File): string | null {
  const meta = DOC_META[key];
  if (!meta) return null;
  const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
  if (!meta.accept.split(",").includes(ext)) {
    return `${COLLECTION_LABELS[key]}: format harus ${meta.note.split(",")[0]}.`;
  }
  if (file.size > meta.maxMb * 1024 * 1024) {
    return `${COLLECTION_LABELS[key]}: ukuran melebihi ${meta.maxMb} MB.`;
  }
  return null;
}

export default function CreateSubmissionForm({
  token,
  onDone,
}: CreateSubmissionFormProps) {
  const thisYear = new Date().getFullYear();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [readerGroup, setReaderGroup] = useState("");
  const [bookType, setBookType] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(String(thisYear));
  const [synopsis, setSynopsis] = useState("");
  const [pageCount, setPageCount] = useState("");
  const [bookHeight, setBookHeight] = useState(BOOK_HEIGHTS[0]);
  const [edition, setEdition] = useState("");
  const [series, setSeries] = useState("");
  const [files, setFiles] = useState<Files>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function reset() {
    setTitle("");
    setAuthorName("");
    setReaderGroup("");
    setBookType("");
    setMonth("");
    setYear(String(thisYear));
    setSynopsis("");
    setPageCount("");
    setBookHeight(BOOK_HEIGHTS[0]);
    setEdition("");
    setSeries("");
    setFiles({});
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    for (const [key, file] of Object.entries(files)) {
      const problem = file ? fileProblem(key, file) : null;
      if (problem) {
        setError(problem);
        return;
      }
    }

    setBusy(true);
    let draftId: number | null = null;
    try {
      const res = await api<SubmissionActionResponse>("/submissions", {
        method: "POST",
        token,
        body: {
          title,
          author_name: authorName,
          reader_group: readerGroup || undefined,
          book_type: bookType || undefined,
          expected_month: month ? Number(month) : undefined,
          expected_year: month && year ? Number(year) : undefined,
          synopsis: synopsis || undefined,
          page_count: pageCount ? Number(pageCount) : undefined,
          book_height: bookHeight || undefined,
          edition: edition || undefined,
          series: series || undefined,
        },
      });
      draftId = res.data.id;
    } catch (err) {
      setError(
        err instanceof ApiError
          ? firstError(err.errors, err.message)
          : "Gagal membuat pengajuan.",
      );
      setBusy(false);
      return;
    }

    // Draf sudah tersimpan; unggah lampiran satu per satu.
    const failed: string[] = [];
    for (const [key, file] of Object.entries(files)) {
      if (!file) continue;
      const form = new FormData();
      form.append("collection", key);
      form.append("file", file);
      try {
        await api<SubmissionActionResponse>(`/submissions/${draftId}/documents`, {
          method: "POST",
          token,
          form,
        });
      } catch {
        failed.push(COLLECTION_LABELS[key] ?? key);
      }
    }

    setBusy(false);
    if (failed.length > 0) {
      // Draf tetap ada; user melengkapi sisanya lewat tombol "Kelola".
      setNotice(
        `Draf tersimpan, tetapi ${failed.length} lampiran gagal diunggah (${failed.join(", ")}). Unggah ulang lewat tombol "Kelola" pada daftar pengajuan.`,
      );
      reset();
      setOpen(false);
      onDone();
      return;
    }
    reset();
    setOpen(false);
    onDone();
  }

  return (
    <div>
      {notice && !open && (
        <div role="alert" className="mb-3 rounded-lg bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          {notice}
        </div>
      )}
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setOpen(true);
          }}
          className="inline-flex min-h-[44px] items-center rounded-full bg-uninus px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-uninus-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus focus-visible:ring-offset-2"
        >
          + Buat Draft Pengajuan
        </button>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              Form Pengajuan ISBN
            </h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup formulir pengajuan baru"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus focus-visible:ring-offset-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <label htmlFor="create-title" className={LABEL}>
                Judul Buku <span className="text-red-500">*</span>
              </label>
              <input
                id="create-title"
                type="text"
                required
                maxLength={255}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={INPUT}
                placeholder="Judul buku Anda"
              />
            </div>

            <div>
              <label htmlFor="create-author" className={LABEL}>
                Kepengarangan / Penulis / Editor <span className="text-red-500">*</span>
              </label>
              <input
                id="create-author"
                type="text"
                required
                maxLength={255}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className={INPUT}
                placeholder="Nama penulis atau editor"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="create-reader" className={LABEL}>
                  Kelompok Pembaca
                </label>
                <input
                  id="create-reader"
                  type="text"
                  list="reader-groups"
                  maxLength={100}
                  value={readerGroup}
                  onChange={(e) => setReaderGroup(e.target.value)}
                  className={INPUT}
                  placeholder="Pilih atau ketik"
                />
                <datalist id="reader-groups">
                  {READER_GROUPS.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </div>

              <fieldset>
                <legend className={LABEL}>Jenis Pustaka</legend>
                <div className="flex gap-6 py-2.5">
                  {[
                    ["FIKSI", "Fiksi"],
                    ["NON_FIKSI", "Non Fiksi"],
                  ].map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="radio"
                        name="book_type"
                        value={value}
                        checked={bookType === value}
                        onChange={() => setBookType(value)}
                        className="h-4 w-4 accent-uninus"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="create-month" className={LABEL}>
                  Perkiraan Terbit — Bulan
                </label>
                <select
                  id="create-month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className={INPUT}
                >
                  <option value="">Pilih bulan</option>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="create-year" className={LABEL}>
                  Perkiraan Terbit — Tahun
                </label>
                <select
                  id="create-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className={INPUT}
                >
                  {Array.from({ length: 6 }, (_, i) => thisYear + i).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="create-synopsis" className={LABEL}>
                Deskripsi / Abstrak Buku
              </label>
              <textarea
                id="create-synopsis"
                rows={4}
                maxLength={5000}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                className={`${INPUT} resize-none`}
                placeholder="Ringkasan isi buku"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="create-pages" className={LABEL}>
                  Jumlah Halaman
                </label>
                <input
                  id="create-pages"
                  type="number"
                  min={1}
                  max={5000}
                  inputMode="numeric"
                  value={pageCount}
                  onChange={(e) => setPageCount(e.target.value)}
                  className={INPUT}
                  placeholder="mis. 220"
                />
              </div>
              <div>
                <label htmlFor="create-height" className={LABEL}>
                  Tinggi Buku
                </label>
                <input
                  id="create-height"
                  type="text"
                  list="book-heights"
                  maxLength={50}
                  value={bookHeight}
                  onChange={(e) => setBookHeight(e.target.value)}
                  className={INPUT}
                />
                <datalist id="book-heights">
                  {BOOK_HEIGHTS.map((h) => (
                    <option key={h} value={h} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="create-edition" className={LABEL}>
                  Edisi Buku <span className="font-normal text-gray-400">(jika ada)</span>
                </label>
                <input
                  id="create-edition"
                  type="text"
                  maxLength={100}
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="create-series" className={LABEL}>
                  Seri Buku <span className="font-normal text-gray-400">(jika ada)</span>
                </label>
                <input
                  id="create-series"
                  type="text"
                  maxLength={150}
                  value={series}
                  onChange={(e) => setSeries(e.target.value)}
                  className={INPUT}
                />
              </div>
            </div>

            <fieldset className="rounded-xl border border-gray-200 p-4">
              <legend className="px-2 text-sm font-bold text-gray-800">
                File Attachment
              </legend>
              <p className="mb-3 text-xs text-gray-500">
                Boleh diunggah sekarang atau nanti lewat tombol &quot;Kelola&quot;.
                Seluruh dokumen harus lengkap sebelum pengajuan dikirim.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {USER_DOC_ORDER.map((key) => {
                  const template = DOC_TEMPLATES[key];
                  return (
                    <div key={key} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                      <label htmlFor={`file-${key}`} className="text-sm font-semibold text-gray-700">
                        {COLLECTION_LABELS[key]}
                      </label>
                      <p className="text-xs text-gray-500">{DOC_META[key].note}</p>
                      {template &&
                        (template.url ? (
                          <a
                            href={template.url}
                            download
                            className="text-xs font-semibold text-uninus underline-offset-2 hover:underline"
                          >
                            Unduh template
                          </a>
                        ) : (
                          <p className="text-xs italic text-gray-400">Template menyusul</p>
                        ))}
                      <input
                        id={`file-${key}`}
                        type="file"
                        accept={DOC_META[key].accept}
                        onChange={(e) =>
                          setFiles((f) => ({ ...f, [key]: e.target.files?.[0] }))
                        }
                        className="mt-2 block w-full text-xs text-gray-600 file:mr-3 file:rounded-full file:border-0 file:bg-uninus-soft file:px-4 file:py-2 file:text-xs file:font-semibold file:text-uninus-dark"
                      />
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-uninus px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-uninus-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Menyimpan..." : "Simpan Draft"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
