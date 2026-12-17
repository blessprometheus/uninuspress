/** Label & ketentuan dokumen pengajuan (dipakai form buat draft dan tabel pengajuan). */

export const COLLECTION_LABELS: Record<string, string> = {
  isbn_request_letter: "Surat Permohonan ISBN",
  originality_letter: "Surat Keaslian Karya",
  title_page: "Halaman Judul",
  title_page_back: "Halaman Balik Halaman Judul",
  foreword: "Kata Pengantar",
  table_of_contents: "Daftar Isi",
  cover_front: "Cover Buku (Depan)",
  cover_back: "Cover Belakang",
  payment_receipt: "Bukti Pembayaran (Kwitansi Lunas)",
  dummy_file: "File Dummy (sesuai template)",
  synopsis: "Sinopsis",
  manuscript: "Naskah Word",
  plagiarism_check: "Bukti Cek Plagiasi",
  layout_pdf: "PDF Layout",
  final_word: "Word Final",
  perpusnas_result_pdf: "PDF Hasil Perpusnas",
  submission_receipt: "Bukti Pengajuan (PDF)",
};

/** Urutan dokumen yang diunggah user: lampiran Form ISBN lebih dulu, lalu dokumen naskah. */
export const USER_DOC_ORDER = [
  "isbn_request_letter",
  "originality_letter",
  "title_page",
  "title_page_back",
  "foreword",
  "table_of_contents",
  "cover_front",
  "payment_receipt",
  "dummy_file",
  "synopsis",
  "manuscript",
  "cover_back",
  "plagiarism_check",
] as const;

const DOC_PDF = { note: "PDF/DOC/DOCX, maks 10 MB", accept: ".pdf,.doc,.docx", maxMb: 10 };

/** Ketentuan file per dokumen (docs/requirements.md #6). */
export const DOC_META: Record<string, { note: string; accept: string; maxMb: number }> = {
  isbn_request_letter: DOC_PDF,
  originality_letter: DOC_PDF,
  title_page: DOC_PDF,
  title_page_back: DOC_PDF,
  foreword: DOC_PDF,
  table_of_contents: DOC_PDF,
  dummy_file: DOC_PDF,
  synopsis: { note: "DOC/PDF, maks 10 MB", accept: ".doc,.docx,.pdf", maxMb: 10 },
  manuscript: { note: "DOCX/DOC, maks 20 MB", accept: ".doc,.docx", maxMb: 20 },
  cover_front: { note: "JPG/PNG, maks 5 MB", accept: ".jpg,.jpeg,.png", maxMb: 5 },
  cover_back: { note: "JPG/PNG, maks 5 MB", accept: ".jpg,.jpeg,.png", maxMb: 5 },
  payment_receipt: { note: "JPG/PNG, maks 5 MB", accept: ".jpg,.jpeg,.png", maxMb: 5 },
  plagiarism_check: { note: "PDF", accept: ".pdf", maxMb: 10 },
};

/**
 * Dokumen yang punya template untuk diunduh user.
 * `url` diisi path file di /public/templates/ begitu file template diterima
 * dari pemilik; selama null, UI menampilkan "Template menyusul".
 */
export const DOC_TEMPLATES: Record<string, { url: string | null }> = {
  isbn_request_letter: { url: null },
  originality_letter: { url: null },
  dummy_file: { url: null },
};
