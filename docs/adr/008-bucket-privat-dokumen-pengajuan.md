# ADR-008: Dokumen Pengajuan Disimpan di Bucket Wasabi Privat

**Status:** Accepted (2026-12-15) — kode siap; pemindahan data menunggu bucket dibuat
**Date:** 2026-12-15

## Context
Audit 2026-12-15: seluruh isi bucket `unicloud` dapat dibaca publik. Dokumen
pengajuan (naskah, kwitansi, bukti plagiasi, hasil layout) dapat diunduh tanpa
login lewat URL langsung `…wasabisys.com/{id_media}/{koleksi}_v{n}.{ext}` — id
berurutan dan nama berpola sehingga dapat ditebak. Ini melanggar
requirements #18 (akses file hanya pemilik, admin, pelaksana yang ditugaskan).
Otorisasi aplikasi sudah benar, tetapi tidak berlaku untuk akses langsung ke S3.

## Decision
- Dokumen pengajuan (semua koleksi `Submission`) disimpan di **bucket privat
  terpisah** (disk `s3_private`, env `PRIVATE_AWS_*`, `PRIVATE_MEDIA_DISK`).
  Bucket tanpa policy publik; berkas hanya dapat diambil lewat endpoint aplikasi
  (`Media::toResponse`) setelah cek otorisasi.
- Cover buku dan aset publik lain tetap di bucket publik (memang untuk umum).
- Perintah `php artisan media:move-submission-docs` memindahkan berkas lama:
  salin → verifikasi ukuran → ubah `media.disk`; sumber baru dihapus bila
  `--delete-source`. Idempoten, ada `--dry-run`.
- Sebelum `PRIVATE_MEDIA_DISK` diisi, perilaku lama dipertahankan (fallback ke
  `MEDIA_DISK`) agar deploy kode tidak mengubah apa pun.

## Consequences
- Setelah migrasi + `--delete-source`, URL langsung lama menjadi 404/403.
- Butuh bucket Wasabi baru dan kredensial di `.env` server (bukan di repo).
- Biaya storage bertambah minimal (data dipindah, bukan digandakan, bila sumber dihapus).
