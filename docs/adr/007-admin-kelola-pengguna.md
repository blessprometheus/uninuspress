# ADR-007: Admin Mengelola Akun Pengguna (Tambah, Ubah, Nonaktifkan, Hapus)

**Status:** Proposed (menunggu persetujuan)
**Date:** 2026-12-15

## Context
Saat ini admin hanya bisa membuat dan menonaktifkan akun PELAKSANA. Kebutuhan
baru: admin dapat menambah dan menghapus akun **PELAKSANA** dan **USER**.
Aturan proyek: riwayat/audit trail status pengajuan tidak boleh dihapus, dan
setiap riwayat mereferensikan user yang melakukan aksi.

## Decision
- Admin dapat: melihat daftar (filter role, cari), menambah, mengubah
  (nama/email/telepon), menonaktifkan/mengaktifkan, mereset password, dan
  menghapus akun dengan role **USER** dan **PELAKSANA**.
- Admin **tidak** dapat membuat/menghapus/mengubah akun ADMIN lewat UI
  (mencegah eskalasi hak akses; ADMIN dibuat lewat seeder/server).
- Admin tidak dapat menghapus/menonaktifkan dirinya sendiri.
- **Hapus = soft delete** (`deleted_at`): akun tidak bisa login dan hilang dari
  daftar, tetapi baris tetap ada sehingga history pengajuan tidak yatim.
- Penghapusan **ditolak** bila: USER punya pengajuan yang belum `COMPLETED`;
  PELAKSANA masih memegang pengajuan aktif (harus dialihkan dulu).
- Setiap aksi admin (tambah/ubah/hapus/reset) dicatat di audit log
  (siapa, aksi, target, waktu).
- Password awal/reset mengikuti aturan: min 10 karakter, huruf + angka.

## Consequences
- Email akun yang dihapus tetap "terpakai" kecuali unique index dibuat parsial
  (hanya baris belum terhapus) — ditangani di migrasi.
- Butuh tabel `audit_logs` baru (juga dipakai untuk aksi konten pada ADR-006).
