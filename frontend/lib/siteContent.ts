/**
 * Konten situs publik yang dapat diedit admin (ADR-006).
 * File ini = teks BAWAAN (cadangan bila API gagal / belum pernah diedit).
 * Aman dipakai di server maupun client.
 */

export interface Hero { eyebrow: string; title1: string; title2: string; body: string }
export interface TitleDesc { title: string; desc: string }
export interface NoTitleDesc extends TitleDesc { no: string }
export interface Stat { value: string; label: string }
export interface Pkg { name: string; note: string; features: string[]; highlight: boolean }
export interface Req { label: string; note: string }
export interface Member { name: string; role: string }
export interface ContactItem { label: string; value: string }

export interface SiteContent {
  "home.hero": Hero;
  "home.services": TitleDesc[];
  "home.benefits": TitleDesc[];
  "home.steps": NoTitleDesc[];
  "home.stats": Stat[];
  packages: Pkg[];
  "about.paragraphs": string[];
  "about.pillars": TitleDesc[];
  "about.team": Member[];
  "layanan.steps": NoTitleDesc[];
  "layanan.requirements": Req[];
  "layanan.details": TitleDesc[];
  "contact.items": ContactItem[];
}
export type ContentKey = keyof SiteContent;

export const DEFAULT_CONTENT: SiteContent = {
  "home.hero": {
    eyebrow: "Penerbitan Buku UNINUS",
    title1: "Dari naskah menjadi buku,",
    title2: "terbitan resmi.",
    body: "UNINUS Press melayani pengajuan penerbitan buku bagi dosen, mahasiswa, peneliti, dan masyarakat umum. Pantau perjalanan naskah Anda dari verifikasi hingga ISBN—semua tercatat dan transparan.",
  },
  "home.services": [
    { title: "Pengajuan Naskah", desc: "Ajukan naskah buku Anda secara online, pantau statusnya kapan saja dari dashboard." },
    { title: "Verifikasi Dokumen", desc: "Kelengkapan dokumen diverifikasi admin secara transparan, dengan catatan bila perlu revisi." },
    { title: "Layouting & Desain", desc: "Pelaksana menata letak dan desain hingga menghasilkan PDF serta Word final siap terbit." },
    { title: "Perpusnas & ISBN", desc: "Naskah diusulkan ke Perpustakaan Nasional untuk penetapan ISBN dan registrasi nasional." },
    { title: "Monitoring Transparan", desc: "Setiap tahap tercatat dalam riwayat status dan notifikasi, sehingga proses dapat dipantau." },
    { title: "Dokumen Aman", desc: "Naskah Anda tersimpan terenkripsi dan hanya dapat diakses pihak yang berwenang." },
  ],
  "home.benefits": [
    { title: "Layanan Terpadu", desc: "Satu pintu untuk seluruh proses penerbitan, dari verifikasi hingga distribusi." },
    { title: "Editor & Layouter Profesional", desc: "Tim editor dan layouter berpengalaman untuk hasil naskah yang siap terbit." },
    { title: "Hemat Waktu", desc: "Alur online yang efisien memangkas waktu penerbitan tanpa bolak-balik berkas." },
    { title: "Format Digital & Cetak", desc: "Dukungan format buku digital dan/atau cetak sesuai kebutuhan penulis." },
    { title: "Royalti Transparan", desc: "Sistem bagi hasil yang jelas untuk setiap judul yang terbit." },
    { title: "Pendampingan Penulis", desc: "Tim kami memandu setiap tahap hingga buku Anda resmi terbit." },
  ],
  "home.steps": [
    { no: "01", title: "Ajukan Naskah", desc: "Daftar, lengkapi dokumen, dan bayar biaya penerbitan di awal." },
    { no: "02", title: "Verifikasi & Review", desc: "Admin lalu pelaksana meninjau naskah dan memberi catatan bila perlu." },
    { no: "03", title: "Layouting", desc: "Pelaksana menata naskah menjadi PDF dan Word final yang rapi." },
    { no: "04", title: "Perpusnas & Terbit", desc: "Usulan ke Perpusnas, penetapan ISBN, lalu buku siap didistribusikan." },
  ],
  "home.stats": [
    { value: "500+", label: "Judul Terbit" },
    { value: "300+", label: "Penulis" },
    { value: "10+", label: "Tahun Berkarya" },
    { value: "100%", label: "Proses Transparan" },
  ],
  packages: [
    { name: "Dasar", note: "Untuk naskah yang sudah rapi dan siap terbit.", features: ["Pengurusan ISBN", "Layouting dasar", "1x revisi naskah"], highlight: false },
    { name: "Standar", note: "Paling banyak dipilih penulis pemula.", features: ["Semua fitur Dasar", "Desain sampul depan & belakang", "Editing & proofreading", "Distribusi ke Katalog Buku"], highlight: true },
    { name: "Premium", note: "Pendampingan penuh hingga pemasaran.", features: ["Semua fitur Standar", "Pemasaran prioritas", "Format cetak & digital", "Pendampingan khusus penulis"], highlight: false },
  ],
  "about.paragraphs": [
    "UNINUS Press adalah unit penerbitan yang berada di lingkungan Universitas Islam Nusantara (UNINUS) Bandung. Berlandaskan nilai-nilai Ahlussunnah wal Jama'ah An-Nahdliyah, UNINUS Press hadir untuk mendukung pengembangan ilmu pengetahuan melalui penerbitan buku yang bermutu dan berintegritas.",
    "Kami melayani pengajuan penerbitan buku bagi dosen, peneliti, mahasiswa, dan masyarakat umum. Dengan sistem pengajuan daring yang transparan, setiap penulis dapat memantau perkembangan penerbitan bukunya secara real-time — mulai dari verifikasi dokumen, review pelaksana, proses layouting, hingga pengusulan ke Perpustakaan Nasional.",
  ],
  "about.pillars": [
    { title: "Visi", desc: "Menjadi penerbit kampus yang unggul dan terpercaya dalam menyebarluaskan karya ilmiah." },
    { title: "Misi", desc: "Menerbitkan karya berkualitas, membina penulis, dan mendukung tri dharma perguruan tinggi." },
    { title: "Nilai", desc: "Integritas, transparansi, dan mutu dalam setiap proses penerbitan." },
  ],
  "about.team": [
    { name: "Prof. Dr. H. Deded Setiadi, S.Pd., M.T.", role: "Penanggung Jawab" },
    { name: "Dr. H. Ahmad Fauzi, M.Ag.", role: "Ketua Redaksi" },
    { name: "Siti Rahmawati, S.S., M.Hum.", role: "Editor Penyelia" },
    { name: "Rizky Ramadhan, S.Ds.", role: "Layouter" },
  ],
  "layanan.steps": [
    { no: "01", title: "Registrasi & Pengajuan", desc: "Daftar akun lalu ajukan naskah beserta dokumen kelengkapan (sinopsis, naskah, cover, kwitansi, dan bukti cek plagiasi)." },
    { no: "02", title: "Verifikasi Dokumen", desc: "Admin memverifikasi kelengkapan dan kesesuaian dokumen. Jika ada yang kurang, Anda akan diminta memperbaiki." },
    { no: "03", title: "Review & Layouting", desc: "Pelaksana meninjau naskah dan melakukan proses layouting hingga menghasilkan PDF dan Word final." },
    { no: "04", title: "Pengusulan Perpusnas", desc: "Hasil layout diajukan ke Perpustakaan Nasional untuk mendapatkan ISBN dan identitas katalog." },
    { no: "05", title: "Penerbitan", desc: "PDF hasil resmi diunggah, Anda dapat mengunduhnya, dan buku dapat dipajang di Katalog Buku kami." },
  ],
  "layanan.requirements": [
    { label: "Sinopsis", note: "DOC/PDF, maks. 10 MB" },
    { label: "Naskah Buku", note: "DOCX/DOC, maks. 20 MB" },
    { label: "Cover Depan & Belakang", note: "JPG/PNG, maks. 5 MB" },
    { label: "Kwitansi Lunas Keuangan", note: "JPG/PNG, maks. 5 MB" },
    { label: "Bukti Cek Plagiasi", note: "PDF" },
  ],
  "layanan.details": [
    { title: "Pengurusan ISBN", desc: "Pengurusan ISBN buku Anda melalui Perpustakaan Nasional dengan proses yang terjamin dan terdokumentasi." },
    { title: "Layanan Terpadu (One Stop Service)", desc: "Seluruh proses penerbitan ditangani dari satu pintu: pengajuan, verifikasi, produksi, hingga distribusi." },
    { title: "Penyuntingan & Layout", desc: "Penyuntingan bahasa dan pengaturan tata letak (layouting) oleh editor dan layouter profesional." },
    { title: "Desain Sampul Buku", desc: "Desain sampul depan dan belakang yang menarik sesuai tema dan kaidah penerbitan buku." },
    { title: "Pemasaran Buku", desc: "Buku yang terbit dipasarkan melalui katalog, toko buku pengarang, dan marketplace." },
    { title: "Buku Digital & Cetak", desc: "Hasil akhir tersedia dalam format digital (PDF) dan/atau cetak sesuai kebutuhan penulis." },
  ],
  "contact.items": [
    { label: "Alamat", value: "Jl. Soekarno-Hatta No.530, Bandung, Jawa Barat 40286" },
    { label: "Email", value: "press@uninus.ac.id" },
    { label: "Telepon / WhatsApp", value: "0811-2311-530" },
    { label: "Jam Kerja", value: "Senin - Jumat, 08.00 - 16.00 WIB" },
  ],
};

/** Gabungkan hasil API dengan bawaan; bentuk yang tidak cocok diabaikan. */
export function mergeContent(stored: Record<string, unknown> | null | undefined): SiteContent {
  const out = { ...DEFAULT_CONTENT } as Record<string, unknown>;
  if (!stored || typeof stored !== "object") return out as unknown as SiteContent;
  for (const key of Object.keys(DEFAULT_CONTENT) as ContentKey[]) {
    const v = stored[key];
    const d = DEFAULT_CONTENT[key];
    if (v === undefined || v === null) continue;
    if (Array.isArray(d) ? Array.isArray(v) && v.length > 0 : typeof v === "object" && !Array.isArray(v)) {
      out[key] = Array.isArray(d) ? v : { ...(d as object), ...(v as object) };
    }
  }
  return out as unknown as SiteContent;
}
