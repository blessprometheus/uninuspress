# ADR-007: Admin Mengelola Akun Pengguna (Tambah, Ubah, Nonaktifkan, Hapus)

**Status:** Accepted (diubah sesuai keputusan pemilik, 2026-12-15)
**Date:** 2026-12-15

## Context
Saat ini admin hanya bisa membuat dan menonaktifkan akun PELAKSANA. Kebutuhan
baru: admin dapat menambah dan menghapus akun **PELAKSANA** dan **USER**.
Aturan proyek: riwayat/audit trail status pengajuan tidak boleh dihapus, dan
setiap riwayat mereferensikan user yang melakukan aksi.

## Decision
- Admin dapat: melihat daftar (filter role, cari), menambah, mengubah
  (nama/email/telepon), menonaktifkan/mengaktifkan, mereset password, dan
  menghapus akun **USER, PELAKSANA, dan ADMIN** (endpoint `/api/admin/users`).
- Admin boleh menambah ADMIN lain (keputusan pemilik; risiko: satu akun admin
  yang bocor dapat membuat admin baru — dimitigasi audit log + rate limit).
- Pagar: tidak boleh menghapus/menonaktifkan **diri sendiri** dan **satu-satunya
  Admin aktif**.
- **Hapus = permanen (hard delete).** Pemilik memutuskan riwayat boleh hilang
  (mengubah aturan "history tidak boleh dihapus" di AGENTS.md untuk kasus ini).
  Menghapus USER ikut menghapus pengajuan, dokumen (berkas storage), dan
  riwayatnya. Buku di Katalog tetap ada (relasi dilepas). Riwayat aksi user
  pada pengajuan orang lain tetap, `actor_id` menjadi kosong.
- Pengecualian: **PELAKSANA yang masih memegang pengajuan belum `COMPLETED`
  tidak bisa dihapus** (alur akan macet; belum ada fitur pindah tugas) —
  nonaktifkan saja.
- Nonaktifkan/reset password mencabut semua token akun itu.
- Setiap aksi (buat/ubah/hapus) dicatat di tabel `audit_logs`
  (siapa, aksi, target, IP, waktu). Log audit tidak ikut terhapus.
- Password: min 10 karakter, huruf + angka.

## Consequences
- Email akun yang dihapus tetap "terpakai" kecuali unique index dibuat parsial
  (hanya baris belum terhapus) — ditangani di migrasi.
- Butuh tabel `audit_logs` baru (juga dipakai untuk aksi konten pada ADR-006).
