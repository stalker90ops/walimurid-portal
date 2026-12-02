# 👨‍👩‍👧‍👦 Portal Wali Murid & Ruang Konsultasi BK

Aplikasi Web Modern **Portal Wali Murid & Ruang Tumbuh Kembang Karakter Anak (Kolaborasi Sekolah dengan Guru Bimbingan Konseling / BK)** berbasis **Node.js, Express, dan Database SQLite**.

Aplikasi ini menjembatani komunikasi aktif dua arah antara orang tua di rumah dan tim konselor BK di sekolah untuk mendampingi perkembangan mental, kedisiplinan, minat bakat, serta penentuan arah karir dan studi lanjut siswa.

---

## 🌟 Fitur Utama

### 1. 📅 Pemesanan Sesi Konsultasi Psikologi & BK
- **Format Konsultasi Fleksibel**:
  - **Daring (Online via Zoom / Google Meet)**: Tautan video call privat dan passcode otomatis terintegrasi.
  - **Tatap Muka di Sekolah**: Penjadwalan langsung di Ruang Bimbingan Konseling sekolah.
- **Topik Konseling Lengkap**:
  - Minat & Bakat / Penjurusan Karir SMK & Kuliah
  - Kendala Emosional, Motivasi, & Manajemen Stres
  - Hambatan Belajar & Ketuntasan Akademik
  - Penyesuaian Sosial, Pergaulan, & Bullying
- **Alur Kerja Interaktif**:
  - Orang tua mengajukan jadwal & topik keluhan.
  - Guru BK dapat **Menyetujui** (input tautan Zoom / ruang fisik), **Mengubah Jadwal (Reschedule)**, atau **Menyelesaikan Sesi**.
  - Saat sesi selesai, Guru BK menerbitkan **Rangkuman Hasil Konseling** dan **Rekomendasi Tindak Lanjut** untuk orang tua, serta **Catatan Rahasia BK** (khusus internal konselor).

### 2. 🌟 Catatan Perkembangan Karakter (Character Log - Dua Arah)
- **Observasi Perilaku di Sekolah**:
  - **Apresiasi Positif (+Poin)**: Penghargaan atas prestasi, inisiatif gotong royong, dan kedisiplinan.
  - **Perlu Pembinaan & Perhatian (-Poin)**: Peringatan dini keterlambatan, penurunan motivasi, atau indikasi stres.
  - Berlandaskan **Dimensi Profil Pelajar Pancasila** (Beriman, Mandiri, Bernalar Kritis, Kreatif, Gotong Royong, Kebhinekaan Global, Disiplin).
- **Rekomendasi Aksi Orang Tua di Rumah**:
  - Tips konkret dari Guru BK mengenai langkah pendampingan yang tepat di lingkungan keluarga.
- **Interaksi & Konfirmasi Wali Murid**:
  - Orang tua dapat menandai `[✓ Telah Didiskusikan di Rumah]`.
  - Mengirimkan catatan tanggapan balik dari rumah kepada Guru BK secara real-time.

### 3. 🎯 Tes Minat Bakat Digital (Holland RIASEC & Jalur Karir)
- **Instrumen Asesmen Digital Holland (RIASEC)**:
  - 30 butir pertanyaan minat kejuruan terstandar mencakup 6 dimensi:
    - **R (Realistic)**: Praktikal, teknik mekanik, dan alat kerja.
    - **I (Investigative)**: Analitis, riset logika, sains, dan programming.
    - **A (Artistic)**: Kreatif, imajinasi, multimedia, seni, dan desain.
    - **S (Social)**: Kepedulian sosial, mengajar, konseling, dan kerja tim.
    - **E (Enterprising)**: Kepemimpinan, bisnis wirausaha, dan negosiasi.
    - **C (Conventional)**: Keteraturan data, administrasi rapi, dan SOP baku.
- **Analisis & Rekomendasi Instan**:
  - Kalkulasi otomatis 3 kode Holland dominan (misal: IRC, SEC, RIA).
  - Visualisasi interaktif **Radar Chart**.
  - Rekomendasi Jurusan SMK / Vokasi.
  - Rekomendasi Program Studi Perguruan Tinggi (Kuliah).
  - Prospek Karir & Profesi Masa Depan.
- **Unggah Hasil Psikotes Eksternal**:
  - Guru BK dapat melampirkan berkas laporan resmi (PDF) dari biro psikologi mitra.
- **Cetak Lembar Laporan A4 / PDF**:
  - Format resmi lengkap dengan kop sekolah, grafik radar, rincian skor, catatan konselor, dan kolom tanda tangan pengesahan.

---

## 🔑 Akun Demo Siap Pakai (Pre-seeded)

Aplikasi telah dilengkapi tombol **Quick Login Demo (1-Klik)** pada halaman login untuk pengujian instan:

### A. Akun Wali Murid / Siswa
| Nama Siswa | Kelas & Jurusan | NISN (Username) | Password / Tanggal Lahir | Nama Wali |
|---|---|---|---|---|
| **Ahmad Pratama** | XII RPL 1 (Rekayasa Perangkat Lunak) | `0071234501` | `2008-05-15` / `password123` | Bapak Joko Pratama |
| **Siti Nurhaliza** | XI TKJ 2 (Teknik Jaringan Komputer) | `0081234502` | `2008-11-20` / `password123` | Ibu Mariana |
| **Budi Santoso** | XII DKV 1 (Desain Komunikasi Visual) | `0061234503` | `2007-09-08` / `password123` | Bapak Agus Santoso |

### B. Akun Guru Bimbingan Konseling (BK)
| Nama Guru BK | Spesialisasi | Username | Password |
|---|---|---|---|
| **Dra. Hj. Ratna Sari, M.Pd.** | Koordinator BK & Konseling Karir / Minat Bakat | `ratna_bk` | `password123` |
| **Hendra Wijaya, S.Pd., Kons.** | Konselor Pribadi-Sosial & Manajemen Emosi | `hendra_bk` | `password123` |

---

## 🚀 Cara Menjalankan Aplikasi

### Metode 1: Menggunakan File Batch (Direkomendasikan)
1. Cukup klik ganda (double-click) file:
   - `Buka-Aplikasi.bat` (atau `Buka-Portal-Walimurid.bat` di folder utama).
2. Server akan otomatis aktif di port `5880` dan browser web Anda akan terbuka secara otomatis ke alamat `http://localhost:5880`.
3. Untuk mematikan server, jalankan `Hentikan-Server.bat`.
4. Untuk memasang ikon di Desktop Windows, jalankan `Install-Shortcut.bat`.

### Metode 2: Melalui Terminal (Command Prompt / PowerShell)
```bash
cd "c:\Users\Dapodik\Downloads\web\walimurid"
node server.js
```
Akses di browser:
- Lokal: `http://localhost:5880`
- Jaringan LAN / Smartphone Wali Murid: `http://[IP-Komputer-Anda]:5880`

---

## 📁 Struktur Direktori
```text
walimurid/
├── package.json               # Konfigurasi dependensi Node.js
├── server.js                 # Server Express, routing, multer, dan autentikasi
├── database.js               # Database SQLite (node:sqlite) & tabel skema
├── riasecHelper.js           # Algoritma asesmen Holland RIASEC & pemetaan karir
├── data/
│   └── walimurid.db          # Berkas database SQLite persisten
├── uploads/                  # Berkas dokumen PDF psikotes eksternal
├── views/
│   ├── login.ejs             # Halaman login multi-role & demo switcher
│   ├── partials/             # Header, navbar responsif, footer, flash alerts
│   ├── wali/                 # Halaman portal Wali Murid
│   │   ├── dashboard.ejs     # Ringkasan tumbuh kembang anak
│   │   ├── konsultasi.ejs    # Form booking & daftar sesi tatap muka/Zoom
│   │   ├── character-log.ejs # Timeline jurnal karakter & form feedback ortu
│   │   ├── tes-minat-bakat.ejs # Kuesioner RIASEC & radar chart
│   │   └── cetak-minat-bakat.ejs # Lembar A4 siap cetak / PDF
│   └── bk/                   # Halaman portal Guru BK
│       ├── dashboard.ejs     # Monitoring antrean & rekap BK
│       ├── konsultasi.ejs    # Manajemen persetujuan, link Zoom, reschedule
│       ├── character-log.ejs # Input catatan karakter & tips pendampingan
│       ├── siswa-list.ejs    # Direktori siswa bimbingan
│       ├── siswa-detail.ejs  # Profil 360 komprehensif siswa
│       └── hasil-tes.ejs     # Unggah psikotes eksternal & bank asesmen
├── Buka-Aplikasi.bat         # Launcher batch Windows dengan auto-open browser
├── Buka-di-Background.vbs    # Launcher silent tanpa jendela hitam
├── Hentikan-Server.bat       # Script pembunuh proses port 5880
└── Install-Shortcut.bat      # Pemasang shortcut di Desktop
```
