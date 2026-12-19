# Dokumentasi Dependensi & Analisis Studi Kasus (Pertemuan 13)

Dokumen ini mencatat alasan pemilihan dependensi proyek, kebijakan pembaruan, serta analisis penyelesaian tiga studi kasus standar pengelolaan dependensi dan build.

## Ringkasan Dependensi Proyek (`pertemuan-13`)

| Paket | Versi (Pin Exact) | Jenis | Alasan Pemilihan |
| --- | --- | --- | --- |
| `express` | `4.18.2` | Direct (Production) | Web framework HTTP ringan dan matang untuk membangun endpoint REST sederhana (`GET /`). |

Kebijakan pembaruan proyek:
- **Patch:** Dapat diuji dan diperbarui otomatis melalui PR terjadwal (Dependabot/Renovate).
- **Minor:** Memerlukan review ringan dan eksekusi ulang seluruh test CI.
- **Major:** Dilarang diperbarui otomatis; wajib branch terpisah, pembacaan changelog, dan regression testing penuh.

---

## Studi Kasus 1 — "Dependency Hell"

### Skenario Masalah
Dua layanan harus berjalan di satu server yang sama:
- **Service A** membutuhkan `libX@1.x`.
- **Service B** membutuhkan `libX@2.x` (memiliki *breaking change* terhadap versi `1.x`).

### 1. Identifikasi Konflik
Jalankan inspeksi pohon dependensi pada masing-masing proyek untuk melacak paket induk yang menarik konflik versi:

```bash
npm ls libX
# Di Service A -> menampilkan libX@1.x
# Di Service B -> menampilkan libX@2.x
```

### 2. Strategi yang Dipilih: Isolasi Container (Rekomendasi Utama)

```mermaid
flowchart TB
    Server[Host Server Tunggal]
    Server --> A[Container: Service A - Node 20 Alpine]
    Server --> B[Container: Service B - Node 20 Alpine]
    A --> LA[node_modules terisolasi: libX@1.x]
    B --> LB[node_modules terisolasi: libX@2.x]
```

Setiap service dikemas ke dalam **Dockerfile dan container sendiri** sehingga memiliki filesystem, `node_modules`, dan lockfile yang benar-benar terpisah meskipun dijalankan berdampingan pada satu server fisik.

### 3. Bukti Konfigurasi (Contoh Dockerfile Terisolasi per Service)

```dockerfile
# service-a/Dockerfile (memakai package-lock.json dengan libX@1.x)
FROM node:20.11.1-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20.11.1-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder /app/index.js ./index.js
CMD ["node", "index.js"]
```

Konfigurasi identik diterapkan pada `service-b/Dockerfile` dengan manifest dan lockfile yang mengunci `libX@2.x`.

### 4. Perbandingan & Alasan Trade-Off

| Strategi | Kelebihan | Kekurangan / Trade-Off | Kesimpulan |
| --- | --- | --- | --- |
| **Isolasi Container (Dipilih)** | Bebas konflik versi 100%, upgrade satu service tidak mengganggu service lain, environment identik dev–prod | Overhead memori/disk kecil untuk image container & perlu orkestrasi port | **Paling aman** untuk aplikasi produksi multi-service dengan *breaking change* |
| **Monorepo + Workspaces (`npm workspaces`)** | Satu repo memudahkan berbagi kode & manajemen CI terpusat | Resolusi hoisting bisa membingungkan; kedua service tetap berbagi runtime host jika tanpa container | Cocok bila tim membutuhkan repositori tunggal dan versi paket cukup selaras |
| **Dependency Resolution (`overrides` / `resolutions` / Maven BOM)** | Memaksa seluruh proyek memakai satu versi tunggal | Berisiko merusak Service A jika dipaksa naik ke `libX@2.x` tanpa migrasi kode | Hanya darurat jika terpaksa berjalan dalam satu proses/runtime |

---

## Studi Kasus 2 — "Build Tidak Reproducible"

### Skenario Masalah
Build berhasil di laptop developer, tetapi gagal di pipeline CI dengan pesan error **`"module not found"`**. Tim tidak mengetahui penyebab perbedaannya.

### 1. Laporan Diagnosis Berurutan (5 Langkah)

1. **Cek keberadaan lockfile di repositori**
   ```bash
   git ls-files | grep -E "package-lock\.json|yarn\.lock|pnpm-lock\.yaml"
   ```
   *Tujuan:* Memastikan lockfile tidak masuk `.gitignore` sehingga CI membangun pohon dependensi yang sama persis dengan developer.
2. **Cek perintah instalasi di konfigurasi CI**
   Periksa `.github/workflows/*.yml` — apakah masih memakai `npm install` atau sudah memakai **`npm ci`**? `npm install` dapat meresolusi ulang dependensi atau melewati ketidaksinkronan manifest.
3. **Cek konsistensi versi Node.js (`.nvmrc`)**
   Pastikan file `.nvmrc` tersedia dan benar-benar dibaca oleh action `setup-node` lewat `node-version-file`. Perbedaan versi Node antara lokal dan CI dapat mengubah kompatibilitas paket maupun modul bawaan.
4. **Cek cache key di pipeline CI**
   Pastikan cache CI menggunakan key yang terikat pada hash lockfile (pada GitHub Actions, gunakan `cache: "npm"` bersama `cache-dependency-path` yang tepat). Cache usang atau salah path bisa menyuntikkan direktori dependensi yang tidak cocok.
5. **Cek variabel environment & huruf besar/kecil nama file**
   Periksa apakah ada variabel `.env` (seperti `NODE_ENV=production` yang melewatkan `devDependencies` saat build) atau perbedaan *case-sensitivity* antara Windows (case-insensitive) dan Linux runner `ubuntu-latest` (case-sensitive) yang memicu `"module not found"`.

### 2. Diff Perbaikan Standar (`.github/workflows/ci.yml`)

```diff
 jobs:
   build:
     runs-on: ubuntu-latest
     steps:
       - uses: actions/checkout@v4
       - uses: actions/setup-node@v4
         with:
-          node-version: "latest"
+          node-version-file: pertemuan-13/.nvmrc
+          cache: "npm"
+          cache-dependency-path: pertemuan-13/package-lock.json
-      - run: npm install
+      - run: npm ci
       - run: npm run build
```

Tindakan pendukung wajib:
- Commit `package-lock.json` dan hapus dari `.gitignore` jika sebelumnya terabaikan.
- Commit `.nvmrc` (`20.11.1`) sebagai satu sumber kebenaran versi Node.js.
- Dokumentasikan seluruh variabel environment non-rahasia di `.env.example`.

### 3. Bukti Pipeline Hijau
*(Lampirkan tautan/screenshot run hijau dari `.github/workflows/pertemuan-13-ci.yml` di tab GitHub Actions pada laporan akhir sebagai bukti bahwa `node-version-file`, cache berbasis lockfile, dan `npm ci` telah diterapkan.)*

---

## Studi Kasus 3 — "Dependensi Usang & Rentan"

### Skenario Masalah
`npm audit` melaporkan **12 vulnerability (3 critical)**. Tim panik dan ingin langsung menjalankan `npm audit fix --force` di branch `main`.

### Mengapa `npm audit fix --force` Langsung di `main` Salah?
Perintah `--force` menaikkan paket lintas versi `MAJOR` secara otomatis tanpa meninjau *breaking change* maupun dampak ke kode aplikasi. Jika langsung dijalankan di `main`, celah keamanan mungkin tertutup tetapi aplikasi justru berisiko mengalami crash atau regresi fatal di produksi.

### 1. Tabel Klasifikasi Vulnerability (Ilustrasi Pemetaan Skenario 12 Temuan)

> *Catatan: Nama paket di bawah adalah contoh pemetaan skenario 12 vulnerability (3 critical). Untuk bukti audit aktual proyek ini, lihat bagian Laporan Latihan 4.*

| Kategori Severity | Jumlah | Jenis Umum (Direct / Transitive) | Tersedia Fix Non-Breaking? | Prioritas & Tindakan |
| --- | --- | --- | --- | --- |
| **Critical** | 3 | 1 Direct, 2 Transitive | 1 Ya / 2 Perlu upgrade `MAJOR` | **P1 (Segera):** Verifikasi apakah jalur kode rentan dipakai; perbaiki di branch terpisah, baca changelog untuk 2 breaking fix |
| **High** | 4 | 1 Direct, 3 Transitive | 3 Ya / 1 Perlu upgrade induk | **P2 (Tinggi):** Jalankan `npm audit fix` terarah + regression test; jadwalkan upgrade induk |
| **Moderate** | 3 | 3 Transitive | 2 Ya / 1 Belum ada patch | **P3 (Menengah):** Evaluasi mitigasi/risiko, patch pada siklus update rutin |
| **Low** | 2 | 2 Transitive | 2 Ya | **P4 (Rendah):** Ikut teratasi lewat pembaruan terjadwal |
| **Total** | **12** | — | — | **Bertahap di branch terpisah (tanpa `--force` di `main`)** |

### 2. Rencana Perbaikan Bertahap (7 Langkah Standar)
1. **Klasifikasi:** Kelompokkan seluruh 12 temuan berdasarkan *severity* dan ketersediaan perbaikan non-breaking (`npm audit --json` atau tabel manual).
2. **Prioritas & cek keterpakaian:** Utamakan 3 *critical* dan 4 *high*; periksa apakah paket rentan benar-benar dipakai di runtime produksi atau hanya `devDependencies`.
3. **Isolasi branch:** Buat branch baru (`fix/security-audit-deps`) — jangan menyentuh `main` secara langsung.
4. **Perbaikan aman dulu:** Jalankan `npm audit fix` (tanpa `--force`) untuk menutup temuan non-breaking, lalu jalankan `npm test` dan `npm run build`.
5. **Tangani breaking change secara sadar:** Untuk temuan yang butuh kenaikan versi `MAJOR`, baca changelog/migration guide, sesuaikan kode, dan lakukan *regression testing* menyeluruh di staging.
6. **Cegah penumpukan di masa depan:** Aktifkan **Dependabot** (`.github/dependabot.yml`) atau **Renovate** agar patch masuk rutin setiap minggu/bulan dalam PR kecil.
7. **Dokumentasikan:** Catat versi yang diubah, nomor CVE yang ditutup, dan hasil test pada deskripsi PR serta `CHANGELOG.md`.

### Contoh Konfigurasi Pencegahan (`.github/dependabot.yml`)

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/pertemuan-13"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
```

### 3. Bukti Audit Bersih & Test Lulus
*(Lampirkan bukti output `npm audit` sebelum vs sesudah dari Latihan 4 serta output `npm test` `HTTP Status: 200` pada laporan akhir.)*
