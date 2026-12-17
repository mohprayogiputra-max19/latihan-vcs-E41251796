# Analisis Kasus: Tim dengan 15 Developer

## 1. Identifikasi Masalah

Berdasarkan skenario:
- 15 developer, semua commit langsung ke `main`
- Tidak ada CI/CD
- Test coverage 25%
- Bug production setiap minggu

### Masalah Utama:

| # | Masalah | Dampak |
|---|---------|--------|
| 1 | Tidak ada branch strategy | Konflik merge, `main` sering rusak |
| 2 | Tidak ada code review | Kode berkualitas rendah masuk |
| 3 | Tidak ada CI/CD | Bug tidak terdeteksi sebelum production |
| 4 | Coverage 25% | Regresi tidak terdeteksi |
| 5 | Tidak ada quality gate | Tidak ada standar minimum kualitas |

### Akar Masalah:
**Kurangnya standarisasi proses integrasi kode** — semua developer bekerja tanpa kontrak yang jelas tentang bagaimana kode diintegrasikan.

---

## 2. Standar yang Harus Diterapkan Pertama

### Prioritas 1 (Minggu 1–2): Branch Protection + Code Review
- **Alasan:** Menghentikan pendarahan (*stop the bleeding*). Tanpa ini, semua perbaikan lain akan sia-sia karena `main` tetap bisa rusak.
- **Aksi:** Aktifkan branch protection di `main`, wajib minimal 1 reviewer sebelum merge.

### Prioritas 2 (Minggu 3–4): CI Sederhana
- **Alasan:** Deteksi dini kerusakan build & test secara otomatis.
- **Aksi:** GitHub Actions minimal — menjalankan `lint` dan `test`.

### Prioritas 3 (Minggu 5–8): Naikkan Coverage Bertahap
- **Alasan:** Tidak bisa langsung 80% dari 25% karena lompatan terlalu besar bagi tim.
- **Aksi:** Target kenaikan +10% setiap 2 minggu.

### Prioritas 4 (Minggu 9–12): Quality Gate + CD
- **Alasan:** Setelah budaya kualitas terbentuk, lakukan otomasi gate secara penuh.
- **Aksi:** Terapkan coverage threshold di CI dan auto-deploy ke lingkungan staging.

---

## 3. Roadmap 3 Bulan

### Bulan 1 — Fondasi
- [ ] Aktifkan branch protection di `main`
- [ ] Terapkan conventional commits
- [ ] Wajib Pull Request (PR) + 1 reviewer
- [ ] Setup CI dasar (`lint` + `test`)
- [ ] Sosialisasi standar ke seluruh tim

### Bulan 2 — Peningkatan
- [ ] Coverage naik ke 50%
- [ ] Wajib unit test untuk setiap fitur baru
- [ ] Setup coverage reporting (Codecov)
- [ ] Mulai menerapkan code review checklist
- [ ] Refactor 5 modul paling kritis dengan unit test

### Bulan 3 — Otomasi Penuh
- [ ] Coverage naik ke 70%
- [ ] Quality gate aktif (CI otomatis gagal jika coverage turun)
- [ ] CD ke staging otomatis
- [ ] Dokumentasi standar lengkap
- [ ] Retrospective & evaluasi jumlah bug production

---

## 4. Metrik Keberhasilan

| Metrik | Baseline | Target 3 Bulan |
|--------|----------|----------------|
| Test coverage | 25% | ≥70% |
| Bug production / minggu | ~5 | ≤1 |
| Waktu merge PR | ? | <1 hari |
| Broken `main` / bulan | ? | 0 |
| Waktu code review | ? | <4 jam |
