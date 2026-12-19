# Laporan Praktikum Standarisasi Coding — Pertemuan 13
## Standar dalam Pengelolaan Dependensi dan Build

- **Nama:** Moh. Prayogi Dwi Prasetyo Putra
- **NIM:** E41251796
- **Program Studi:** D4 Teknik Informatika — Jurusan Teknologi Informasi
- **Institusi:** Politeknik Negeri Jember
- **Repositori GitHub:** `https://github.com/mohprayogiputra-max19/latihan-vcs-E41251796.git`
- **Branch & Direktori Proyek:** `feat/pertemuan-13-dependensi-build` (`pertemuan-13/` dan `.github/workflows/pertemuan-13-ci.yml`)
- **Tanggal:** 19 Desember 2026

---

## Bagian A — Persiapan Environment & Struktur Repositori

- **OS:** Windows 11 (PowerShell & Git Bash, backend WSL 2)
- **Node.js (Lokal):** *(tempel output `node --version` dan `which -a node`)*
- **Node.js (Target `.nvmrc` / CI / Docker):** `20.11.1`
- **npm:** *(tempel output `npm --version`)*
- **Git:** *(tempel output `git --version`)*
- **Docker:** *(tempel output `docker --version`)* — instalasi per-user di `C:\Users\Pongo\AppData\Local\Programs\DockerDesktop\resources\bin`

**Strategi Struktur Repositori:**
Seluruh implementasi Pertemuan 13 diisolasi di dalam subfolder `pertemuan-13/` pada branch `feat/pertemuan-13-dependensi-build` agar tidak menimpa tugas Pertemuan 11–12 di root repositori (ESLint, Prettier, Husky, `commitlint`, Codecov). File workflow CI ditempatkan di root sebagai `.github/workflows/pertemuan-13-ci.yml` dengan `working-directory: pertemuan-13` dan filter `paths:` khusus.

**Kendala Awal & Solusi (Relevansi Standar):**
1. **Cache `PATH` Docker di VS Code:** Perintah `docker` sempat tidak terbaca di terminal VS Code meski engine sudah aktif dan `resources\bin` terdaftar di User `PATH`. Diselesaikan dengan memuat ulang variabel `PATH` dari Registry Windows dan me-restart penuh VS Code.
2. **Isolasi manifest (`package.json`) & `node_modules` root:** Saat `package.json` belum berada di dalam `pertemuan-13/`, eksekusi `npm install` melakukan *parent directory traversal* ke root dan menghapus dependensi Pertemuan 12 (termasuk `commitlint@21.3.0`), sehingga hook Husky `commit-msg` gagal. Dipulihkan dengan `git reset`, `git restore` manifest + lockfile root, menjalankan `npm ci` di root, lalu menulis 6 file starter Pertemuan 13 dalam format UTF-8 tanpa BOM di dalam `pertemuan-13/`.

---

## Laporan: Latihan 1 — Manifest & Lockfile

### 1. Tujuan
Memahami perbedaan peran manifest (`package.json`) dan lockfile (`package-lock.json`) serta membuktikan keberadaan *transitive dependency* di balik satu *direct dependency*.

### 2. Environment
- OS: Windows 11 (PowerShell / Git Bash)
- Node: *(tempel output `node --version`)* | npm: *(tempel output `npm --version`)* | Docker: *(tempel output `docker --version`)*

### 3. Langkah & Perintah
```powershell
Test-Path .\package.json
Select-String -Path package.json -Pattern '"dependencies"' -Context 0,3
Select-String -Path package-lock.json -Pattern '"node_modules/express"' -Context 0,3
(npm ls --all --parseable | Measure-Object -Line).Lines
(Select-String -Path package-lock.json -Pattern '"node_modules/').Count
```

### 4. Hasil
- Output `package.json`: *(tempel output — 1 direct dependency: `"express": "4.18.2"`)*
- Output `package-lock.json`: *(tempel output — `version`, `resolved`, `integrity` SHA-512)*
- Total baris `npm ls --all --parseable`: *(tempel angka puluhan baris milik `pertemuan-13`, bukan 403 milik root)*
- Screenshot terminal: *(sisipkan gambar bukti)*

| Aspek | `package.json` | `package-lock.json` |
| --- | --- | --- |
| Cakupan | 1 *direct dependency* (`express@4.18.2`) | *Direct* + seluruh *transitive dependency* |
| Penguncian sumber & hash | Tidak ada | Ada (`resolved` URL & `integrity` SHA-512) |
| Status di Git | Wajib di-commit | Wajib di-commit untuk aplikasi |

### 5. Analisis
Satu deklarasi `express` pada manifest menarik puluhan *transitive dependency*. `package-lock.json` mengunci versi persis, asal registry, dan hash integritas seluruh pohon tersebut sehingga instalasi di environment berbeda tetap identik. Pengalaman `npm ls` sempat menampilkan `403` saat `package.json` belum berada di `pertemuan-13/` menjadi bukti nyata perilaku *parent directory traversal* npm, sehingga verifikasi `Test-Path .\package.json` penting dilakukan pada repositori multi-proyek.

### 6. Kesimpulan & Refleksi
1. **Mengapa `package.json` tidak cukup untuk menjamin build reproducible?** Karena manifest tidak mengunci versi *transitive dependency*, URL sumber, maupun hash integritas (`sha512`) paket.
2. **Apa yang terjadi jika `package-lock.json` dihapus lalu `npm install` dijalankan?** npm meresolusi ulang seluruh pohon dependensi dari registry ke rilis terbaru yang cocok dengan *range* masing-masing paket, berisiko mengubah perilaku aplikasi antar mesin.
- **Pembelajaran utama:** Selalu cek `git status` sebelum commit agar lockfile ikut ter-track dan tidak masuk `.gitignore`.

---

## Laporan: Latihan 2 — Reproducible Install (`npm ci` vs `npm install`)

### 1. Tujuan
Membuktikan secara matematis lewat checksum SHA-256 bahwa `npm ci` menghasilkan isi `node_modules` yang identik pada setiap instalasi bersih, serta membandingkannya dengan `npm install`.

### 2. Environment
- OS: Windows 11 (PowerShell / Git Bash)
- Node: *(tempel output `node --version`)* | npm: *(tempel output `npm --version`)* | Docker: *(tempel output `docker --version`)*

### 3. Langkah & Perintah
```bash
# Install 1 & 2 (npm ci) + sanity check jumlah file
rm -rf node_modules && npm ci
find node_modules -type f -print0 | xargs -0 sha256sum | LC_ALL=C sort > /tmp/hash1.txt
wc -l /tmp/hash1.txt

rm -rf node_modules && npm ci
find node_modules -type f -print0 | xargs -0 sha256sum | LC_ALL=C sort > /tmp/hash2.txt
diff /tmp/hash1.txt /tmp/hash2.txt && echo "✅ IDENTIK"

# Pembanding (npm install)
rm -rf node_modules && npm install
find node_modules -type f -print0 | xargs -0 sha256sum | LC_ALL=C sort > /tmp/hash3.txt
diff /tmp/hash1.txt /tmp/hash3.txt | head -20
git status -s
```

### 4. Hasil
- Jumlah file yang di-hash (`hash1.txt`): *(tempel angka ratusan/ribuan baris)*
- Hasil `diff hash1.txt hash2.txt`: *(tempel output `✅ IDENTIK`)*
- Hasil `diff hash1.txt hash3.txt` & `git status -s`: *(tempel output aktual)*
- Screenshot terminal: *(sisipkan gambar bukti)*

| Perbandingan | Perintah | Hasil Diff | Keterangan |
| --- | --- | --- | --- |
| Install 1 vs 2 | `npm ci` vs `npm ci` | 0 perbedaan (`IDENTIK`) | Deterministic & bit-for-bit identik |
| Install 1 vs 3 | `npm ci` vs `npm install` | *(isi hasil aktual)* | `npm install` berisiko memodifikasi lockfile jika manifest/range berubah |

### 5. Analisis
Pengecekan jumlah baris `hash1.txt` memastikan perbandingan tidak dilakukan pada file kosong. `npm ci` menghapus `node_modules` yang ada, membaca `package-lock.json` secara ketat tanpa pernah mengubahnya, dan langsung gagal apabila tidak sinkron dengan `package.json`. Itulah sebabnya `npm ci` wajib dipakai pada pipeline CI/CD.

### 6. Kesimpulan & Refleksi
1. **Kapan `npm install` masih boleh dipakai?** Saat pengembangan lokal ketika menambah, menghapus, atau memperbarui dependensi baru dan perubahan lockfile memang akan di-commit.
2. **Mengapa `npm ci` lebih cepat di CI?** Karena melewati tahap resolusi pohon versi (*dependency resolution*) dan langsung mengekstrak paket exact dari lockfile.
- **Pembelajaran utama:** Kombinasi `package-lock.json` + `npm ci` menghilangkan ketidakkonsistenan instalasi antar environment.

---

## Laporan: Latihan 3 — Pin Versi Exact vs Range (`^`)

### 1. Tujuan
Menguji dampak penggunaan range caret (`^`) dibanding versi exact terhadap sifat deterministik instalasi dependensi.

### 2. Environment
- OS: Windows 11 (PowerShell)
- Node: *(tempel output `node --version`)* | npm: *(tempel output `npm --version`)*

### 3. Langkah & Perintah
```powershell
# Ubah package.json ke "express": "^4.18.2" lalu:
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install
npm ls express

# Kembalikan ke "express": "4.18.2" lalu:
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install
npm ls express
```

### 4. Hasil
| Skenario `package.json` | Output `npm ls express` | Deterministik? |
| --- | --- | --- |
| `"express": "^4.18.2"` | *(tempel versi aktual yang tertarik)* | Tidak (bergeser ke rilis `4.x` terbaru di bawah `5.0.0`) |
| `"express": "4.18.2"` | `express@4.18.2` | Ya untuk *direct dependency* (lockfile tetap mengunci *transitive*) |

*(Tempel teks output kedua `npm ls express` dan sisipkan screenshot terminal.)*

### 5. Analisis
Pada SemVer (`MAJOR.MINOR.PATCH`), awalan `^` mengizinkan kenaikan minor dan patch secara otomatis selama `MAJOR` tetap sama. Tanpa lockfile, waktu eksekusi menentukan versi paket yang terpasang. Pinning versi exact ditambah `package-lock.json` mencegah perubahan perilaku aplikasi tanpa adanya perubahan kode.

### 6. Kesimpulan & Refleksi
1. **Library vs aplikasi, mana yang sebaiknya pakai range?** *Library* memakai range (`^`) agar fleksibel saat dipakai berbagai proyek konsumen tanpa duplikasi versi; *aplikasi* produksi wajib memakai versi exact + commit lockfile.
2. **Apa risiko memakai `"latest"`?** Berisiko menarik perubahan *MAJOR* (*breaking change*) secara otomatis pada build berikutnya sehingga aplikasi/CI rusak mendadak.

---

## Laporan: Latihan 4 — Audit Keamanan Dependensi

### 1. Tujuan
Mendeteksi kerentanan (*vulnerability*) pada dependensi *direct* maupun *transitive* dengan `npm audit`, membaca *severity* serta jalur dependensi, lalu menerapkan perbaikan aman tanpa `--force` sembarangan.

### 2. Environment
- OS: Windows 11 (PowerShell)
- Node: *(tempel output `node --version`)* | npm: *(tempel output `npm --version`)*

### 3. Langkah & Perintah
```powershell
npm audit
npm install lodash@4.17.15 --save-exact
npm audit
npm audit fix
npm audit
git diff package.json
npm uninstall lodash
npm audit
npm test
```

### 4. Hasil
*(Catatan dari output awal saat menginstal `express@4.18.2` sempat tercatat `7 vulnerabilities (3 low, 1 moderate, 3 high)`; sesuaikan seluruh baris di bawah dengan output bersih aktual milik `pertemuan-13`.)*

| Tahap | Low | Moderate | High | Critical | Total | Keterangan |
| --- | --- | --- | --- | --- | --- | --- |
| Awal (`express@4.18.2`) | *(isi)* | *(isi)* | *(isi)* | *(isi)* | *(isi)* | Temuan *transitive dependency* |
| Simulasi (+ `lodash@4.17.15`) | *(isi)* | *(isi)* | *(isi)* | *(isi)* | *(isi)* | *Direct dependency* rentan |
| Setelah `npm audit fix` | *(isi)* | *(isi)* | *(isi)* | *(isi)* | *(isi)* | Fix non-breaking |
| Setelah `npm uninstall lodash` | *(isi)* | *(isi)* | *(isi)* | *(isi)* | *(isi)* | Paket tak terpakai dibersihkan |

- Output `npm test` pascaperbaikan: *(tempel `HTTP Status: 200`)*
- Screenshot & teks advisory utama (`lodash@4.17.15` & paket *transitive*): *(tempel di sini)*

### 5. Analisis
`npm audit` berfungsi sebagai *Software Composition Analysis* (SCA) dasar terhadap basis data advisory kerentanan. Memisahkan `npm audit fix` (non-breaking) dari `npm audit fix --force` menjaga kestabilan aplikasi. Penghapusan `lodash` setelah simulasi mencerminkan prinsip minimalisasi dependensi untuk memperkecil *attack surface*.

### 6. Kesimpulan & Refleksi
1. **Arti severity `high` vs `critical`:** `high` berarti celah berdampak serius dan berisiko tinggi dieksploitasi dengan kondisi tertentu; `critical` merupakan tingkat paling parah (sering dapat dieksploitasi jarak jauh tanpa autentikasi) dan menjadi prioritas pertama.
2. **Mengapa `npm audit fix --force` berisiko?** Karena memaksa upgrade ke versi `MAJOR` yang berpotensi mengandung *breaking change* tanpa review kode dan regression test.

---

## Laporan: Latihan 5 — Build Docker Multi-Stage

### 1. Tujuan
Membangun image container Node.js menggunakan *multi-stage build* berbasis `npm ci` agar terisolasi, kecil, konsisten, dan memanfaatkan *layer caching*.

### 2. Environment
- OS: Windows 11 (Docker Engine via WSL 2)
- Docker: *(tempel output `docker --version`)*

### 3. Langkah & Perintah
```powershell
grep -n "npm ci" Dockerfile
docker build -t latihan-app:1.0.0 .
docker images latihan-app
docker run -d -p 3000:3000 --name latihan latihan-app:1.0.0
Start-Sleep -Seconds 2
curl.exe http://localhost:3000
docker stop latihan; docker rm latihan
docker build -t latihan-app:1.0.1 .
docker images latihan-app
```

### 4. Hasil
- Bukti `npm ci` di `Dockerfile`: *(tempel baris `RUN npm ci` dan `RUN npm ci --omit=dev`)*
- Respons `curl.exe http://localhost:3000`: *(tempel `{"status":"ok","message":"Latihan Standar Pengelolaan Dependensi dan Build"}`)*
- Perbandingan ukuran image:

| Repository | Tag | Image ID | Size | Keterangan |
| --- | --- | --- | --- | --- |
| `latihan-app` | `1.0.0` | *(isi)* | *(isi)* | Build awal |
| `latihan-app` | `1.0.1` | *(isi)* | *(isi)* | Build ulang (`CACHED`) |

*(Sisipkan screenshot log build `CACHED`, `docker images`, dan output `curl`.)*

### 5. Analisis
Base image `node:20.11.1-alpine` selaras dengan `.nvmrc`, dan `.dockerignore` mencegah `node_modules` Windows mencemari build context Linux. Pemisahan stage `builder` dan `runner` (`NODE_ENV=production`, `npm ci --omit=dev && npm cache clean --force`) menjaga ukuran image tetap ramping dan aman.

### 6. Kesimpulan & Refleksi
1. **Mengapa multi-stage build menghasilkan image lebih kecil?** Karena cache, build tools, dan `devDependencies` di stage `builder` tidak disalin ke image akhir `runner`.
2. **Mengapa `COPY package*.json` dilakukan sebelum `COPY . .`?** Agar cache layer `npm ci` tidak hangus saat hanya kode aplikasi (`index.js`) yang berubah.
- **Kendala & solusi:** Path CLI Docker sempat belum terbaca di VS Code karena cache `PATH` sebelum restart IDE (lokasi per-user di `AppData\Local\Programs\DockerDesktop\resources\bin`), selesai setelah reload `PATH` dan restart penuh VS Code.

---

## Laporan: Latihan 6 — CI/CD dengan GitHub Actions

### 1. Tujuan
Mengotomasi verifikasi `build`, `lint`, `test`, dan `security-audit` pada environment bersih (*clean checkout*) menggunakan `.github/workflows/pertemuan-13-ci.yml`.

### 2. Environment
- CI Runner: GitHub Actions (`ubuntu-latest`)
- Node CI: `v20.11.1` (dibaca dari `pertemuan-13/.nvmrc`)
- Branch: `feat/pertemuan-13-dependensi-build`

### 3. Langkah & Perintah
```powershell
npm --prefix pertemuan-13 run build
npm --prefix pertemuan-13 run lint
npm --prefix pertemuan-13 test
git add .github/workflows/pertemuan-13-ci.yml
git commit -m "feat: add ci pipeline for pertemuan 13"
git push
# Simulasi gagal: tambahkan `const rusak = ;` pada pertemuan-13/index.js lalu commit & push
# Pemulihan: hapus baris error, commit `fix: restore valid index.js`, lalu push
```

### 4. Hasil
| Skenario | `build` | `lint` | `test` | `security-audit` | Catatan |
| --- | --- | --- | --- | --- | --- |
| Kode valid awal | Hijau | Hijau | Hijau | *(Hijau/Merah — sesuai aktual)* | `npm ci` & `.nvmrc` terbaca |
| Uji gagal (`const rusak = ;`) | Merah | Skipped | Skipped | Skipped | `SyntaxError` di `node --check index.js` |
| Pemulihan kode | Hijau | Hijau | Hijau | *(Hijau/Merah — sesuai aktual)* | Pipeline normal kembali |

*(Tempel teks log teratas error job `build` dan sisipkan screenshot ketiga kondisi tab Actions.)*

### 5. Analisis
Workflow memakai `node-version-file: pertemuan-13/.nvmrc`, `cache: "npm"` dengan `cache-dependency-path: pertemuan-13/package-lock.json`, serta `npm ci` sehingga seluruh 4 job berjalan konsisten di mesin bersih. Uji gagal membuktikan prinsip *fail-fast* dari `needs: build`.

### 6. Kesimpulan & Refleksi
1. **Mengapa `security-audit` bergantung pada `build`?** Agar kuota komputasi CI tidak terbuang mengaudit kode yang masih gagal di-build/*syntax error*, sekaligus mempercepat umpan balik akar masalah pertama.
2. **Apa fungsi `concurrency` di workflow?** Membatalkan run lama yang sudah usang (`cancel-in-progress: true`) saat terjadi beberapa push beruntun pada branch yang sama agar antrean CI tetap efisien.

---

## Bagian C — Ringkasan Analisis 3 Studi Kasus

Dokumentasi lengkap, diagram Mermaid isolasi container, `diff` perbaikan `.github/workflows/ci.yml`, tabel klasifikasi 12 vulnerability (3 critical), serta contoh `.github/dependabot.yml` telah disusun pada file **`pertemuan-13/docs/dependencies.md`** di repositori GitHub.

| Studi Kasus | Akar Masalah | Strategi Standar yang Dipilih | Bukti Utama di `docs/dependencies.md` |
| --- | --- | --- | --- |
| **1. Dependency Hell** | Service A (`libX@1.x`) & Service B (`libX@2.x`) bentrok di satu server | **Isolasi container** per service (trade-off dibanding *workspaces* & *overrides*) | Diagram Mermaid + Dockerfile multi-stage terpisah + tabel trade-off |
| **2. Build Tidak Reproducible** | Sukses lokal, gagal `"module not found"` di CI | Diagnosis 5 langkah: lockfile, `npm ci`, `.nvmrc`, cache key, env/case-sensitivity | `diff` perbaikan workflow CI + tautan run hijau Actions |
| **3. Dependensi Usang & Rentan** | 12 vulnerability (3 critical); tim ingin `--force` di `main` | Klasifikasi severity, branch terpisah, `npm audit fix` bertahap + review *major* + Dependabot | Tabel klasifikasi 12 temuan + rencana 7 langkah + `.github/dependabot.yml` |

---

## Kesimpulan Umum Praktikum

Penerapan standar pengelolaan dependensi dan build—mulai dari manifest exact, commit `package-lock.json`, `npm ci` deterministik, `.nvmrc` sebagai *single source of truth*, Docker *multi-stage*, audit keamanan berkala, hingga pipeline CI terisolasi dengan *fail-fast*—menutup risiko utama *dependency hell*, build tidak konsisten (*"works on my machine"*), dan kerentanan rantai pasok. Dokumentasi keputusan teknis di `docs/dependencies.md` melengkapi alur ini agar kualitas dan keamanan proyek mudah dipelihara oleh tim secara berkelanjutan.
