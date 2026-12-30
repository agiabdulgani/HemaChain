# AGENTS.md — HemaChain

Panduan wajib untuk agen AI (OpenCode) saat bekerja di repositori ini.

## Konteks
- HemaChain adalah **Software Product Line (SPL)** rantai pasok darah & cold chain (Tugas 2 RPLSD, Kelompok 02).
- Satu basis kode melayani beberapa produk (P1 BDRS Dasar, P2 UTD Menengah, P3 UTD Lengkap). Perbedaan produk **hanya** lewat file konfigurasi.
- Sumber kebenaran: `README.md`, `TECH_STANDARDS.md`, `docs/PRD.md`, `docs/arsitektur/ARCHITECTURE.md`, `docs/planning/TODO.md`. Jika ada konflik, ikuti `TECH_STANDARDS.md`.

## Aturan SPL (wajib)
1. **Satu basis kode.** Dilarang menyalin/menfork kode per produk atau membuat cabang logika produk terpisah.
2. **Konfigurasi produk adalah sumber variasi.** Produk dipilih lewat `PRODUCT_CONFIG` yang menunjuk ke `configs/products/*.json`. Jangan hardcode perilaku P1/P2/P3.
3. **Modul per fitur.** Kode fitur opsional ditempatkan di `server/src/modules/<fitur>/` (dan padanan `client/src/features/<fitur>/`). Modul inti: `users`, `stock`, `requests`, `reports`. Modul opsional: `donors`, `lab`, `fractionation`, `temperature`, `excursion`, `delivery`, `expiry`, `csv-export`, `allocation`.
4. **Tanpa `if` fitur tersebar.** Jangan cek flag fitur di banyak tempat. Gunakan registry modul + titik ekstensi/event domain (lihat arsitektur). Route modul nonaktif tidak didaftarkan sehingga endpoint menjawab 404 (FR-CFG-02).
5. **Validasi di server.** Semua aturan domain, RBAC, dan validasi input/config dilakukan/ditegakkan di server (Zod/logic). Frontend hanya untuk UX; jangan percaya input klien.
6. **ID kebutuhan di commit & tes.** Gunakan ID FR/NFR pada pesan commit dan nama tes, mis. `feat(FR-ALC-02): ...`, `test(FR-CFG-01): ...`.

## Teknologi & konvensi (ringkas)
- TypeScript `strict` (server + client). Package manager: **npm** (workspaces), satu `package-lock.json` di root.
- Backend: Node.js LTS + Express 5 + Prisma + PostgreSQL + Zod + JWT + `bcryptjs`.
- Frontend: React + Vite + Tailwind + React Router + TanStack Query + React Hook Form + Zod.
- Tes: Vitest + Supertest. Kualitas: ESLint + Prettier. Tanpa Docker.
- Kode/nama API/tabel/enum: **Inggris**. Teks UI & dokumen: **Bahasa Indonesia**. Jangan tambah komentar kode kecuali diminta.
- Skrip npm harus lintas platform (jangan `export`/`rm -rf`; pakai `cross-env`/`rimraf` bila perlu). File teks LF/UTF-8.

## Struktur yang diharapkan
- `configs/products/p1-bdrs-dasar.json`, `p2-utd-menengah.json`, `p3-utd-lengkap.json`
- `server/src/config/` (schema Zod, loader, feature model/validator C1-C5, OR/XOR)
- `server/src/core/` (app, module registry, auth/RBAC, error handler)
- `server/src/modules/<fitur>/` (satu fitur = satu modul)
- `tests/` untuk tes lintas konfigurasi.

## Cara kerja aman
- Sebelum edit, baca file/konvensi terkait; ikuti pola yang sudah ada.
- Jangan tambah dependensi/pustaka ganda tanpa kebutuhan jelas. Jangan upgrade mayor di tengah proyek.
- Untuk Prisma/Tailwind/Zod/React Router/Express: cek dokumentasi resmi versi yang terpasang sebelum menulis konfigurasi.
- Jangan commit secret (`.env`, token). Jangan commit/push kecuali diminta user.
- Setelah perubahan kode, jalankan lint/typecheck/test yang relevan bila tersedia; jika perintah belum ada, laporkan.

## FR-CFG-01 (konfigurasi & validator)
- Skema config: `configs/product-config.schema.json` (struktur) + validasi runtime Zod di `server/src/config/`.
- Batasan model fitur yang wajib divalidasi saat startup:
  - OR Jenis Komponen: `componentTypes.length >= 1`, nilai dalam {`PRBC`,`TC`,`FFP`}.
  - XOR Alokasi: `allocation` tepat satu dari {`MANUAL`,`FEFO`}.
  - C1: `labTesting => donorManagement`
  - C2: `fractionation => labTesting`
  - C3: `excursionAlert => temperatureMonitoring`
  - C4: `delivery => temperatureMonitoring`
  - C5: `TC in componentTypes => temperatureMonitoring`
- Config tidak valid harus menghentikan aplikasi dengan pesan jelas menyebut ID aturan.
