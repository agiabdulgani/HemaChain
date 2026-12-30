# Catatan Verifikasi & Penggunaan AI - HemaChain (Kelompok 02)

## Anggota Tim
- Agi Abdul Gani (10223110)
- Agnia Amalia (10223112)
- Rendi Fauzi (10223069)
- Abduh Zahid (10223030)

## Rujukan Domain Awal (Tugas 1)
- Sumber: Tugas1_RPLSD_02.pdf (Domain Modeling: Rantai Pasok Transfusi Darah & Cold Chain Management, Kelompok 02).
- Koreksi human-in-the-loop: penghapusan kelas teknis (BarcodeScanner, DatabasePenyimpanan), pemisahan PeralatanPendingin & LogSuhuColdChain, generalisasi KomponenDarah (PRBC, TC, FFP), serta verifikasi WHO (2002) dan CFR Title 21 610.53.

## Log Implementasi & Verifikasi (feat/FR-CFG-01-validator)
1. Commit 79512fd - AGENTS.md, product-config.schema.json, dan konfigurasi awal P1-P3.
2. Commit 3081f4d - loader & validator server/src/config/, scaffold workspace/TS/Vitest/ESLint/Prettier, serta tests/config/fr-cfg-01.test.ts (npm run typecheck, npm run lint, dan npm run test lulus; 18 unit test).

## Tindak Lanjut
- Finalisasi & merge PR dari agiabdulgani/HemaChain ke REFAZ212/HemaChain.
- Penyelarasan akhir docs/SRS.pdf dan publikasi URL deploy konfigurasi produk.
