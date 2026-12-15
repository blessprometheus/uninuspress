# ADR-006: Konten Situs Publik Dikelola Admin dari Dashboard

**Status:** Accepted (2026-12-15)
**Date:** 2026-12-15

## Context
Teks Beranda, Layanan, Kontak, Tentang, Paket Penerbitan, dan Tim Redaksi
masih hardcoded di frontend; mengubahnya butuh developer dan deploy ulang.
Admin perlu mengubahnya sendiri dari dashboard. Role tidak bertambah — fitur
ini untuk role **ADMIN** yang sudah ada.

## Decision
- Tabel `site_contents` (`key` unik, `value` jsonb, `updated_by`, timestamps)
  untuk konten singleton: hero, daftar layanan, langkah, statistik, paket
  penerbitan (daftar + fitur), halaman Tentang, kontak.
- Tabel `team_members` (nama, jabatan, foto di storage S3, `sort_order`,
  `is_active`) untuk Tim Redaksi karena butuh foto & urutan.
- `key` dibatasi whitelist di backend; tiap key punya aturan validasi sendiri
  (panjang, tipe, jumlah item). Hanya teks polos — **tidak ada HTML**, dirender
  sebagai teks di frontend (anti-XSS).
- Endpoint publik read-only `GET /api/content` (di-cache); admin menulis lewat
  `PUT /api/admin/content/{key}` dan CRUD `/api/admin/team-members`.
- Frontend publik mengambil konten dari API dan **selalu punya fallback ke
  teks bawaan** (isi hardcoded saat ini) agar situs tidak kosong bila API
  gagal atau konten belum diisi.
- Riwayat perubahan: `updated_by` + `updated_at` pada tiap konten. Tidak ada
  tabel revisi/rollback (diputuskan pemilik); tersedia tombol reset ke teks bawaan per bagian.

## Consequences
- Admin bisa mengubah teks tanpa deploy; konten yang sudah diubah tidak
  tertimpa deploy berikutnya (disimpan di database).
- Ada satu request tambahan di halaman publik (di-cache untuk meminimalkan).
- Perlu migrasi + seeder yang mengisi nilai awal dari teks yang ada sekarang.
