const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');
const bcrypt = require('bcryptjs');

// Di hosting serverless (Netlify) hanya /tmp yang bisa ditulis
const dataDir = process.env.DB_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'walimurid.db');

const db = new DatabaseSync(dbPath);

function initDatabase() {
  // 1. Table Users
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL, -- 'wali' atau 'bk' atau 'admin'
      nama_lengkap TEXT NOT NULL,
      nomor_wa TEXT,
      email TEXT,
      spesialisasi TEXT,
      siswa_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Table Siswa
  db.exec(`
    CREATE TABLE IF NOT EXISTS siswa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nisn TEXT UNIQUE NOT NULL,
      nama TEXT NOT NULL,
      kelas TEXT NOT NULL,
      jurusan TEXT NOT NULL,
      jenis_kelamin TEXT NOT NULL,
      tanggal_lahir TEXT NOT NULL, -- YYYY-MM-DD
      nama_wali TEXT NOT NULL,
      kontak_wali TEXT,
      guru_bk_id INTEGER,
      foto TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 3. Table Konsultasi
  db.exec(`
    CREATE TABLE IF NOT EXISTS konsultasi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      siswa_id INTEGER NOT NULL,
      wali_id INTEGER NOT NULL,
      guru_bk_id INTEGER NOT NULL,
      topik TEXT NOT NULL,
      tipe_sesi TEXT NOT NULL, -- 'tatap_muka' | 'online_zoom'
      tanggal TEXT NOT NULL,
      jam TEXT NOT NULL,
      catatan_wali TEXT NOT NULL,
      status TEXT DEFAULT 'pending', -- 'pending' | 'approved' | 'rescheduled' | 'completed' | 'cancelled'
      lokasi_ruang TEXT,
      link_zoom TEXT,
      passcode_zoom TEXT,
      alasan_reschedule TEXT,
      hasil_konseling TEXT,
      catatan_rahasia_bk TEXT,
      rekomendasi_tindak_lanjut TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Table Character Logs
  db.exec(`
    CREATE TABLE IF NOT EXISTS character_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      siswa_id INTEGER NOT NULL,
      guru_bk_id INTEGER NOT NULL,
      tanggal TEXT NOT NULL,
      kategori TEXT NOT NULL, -- 'positif' | 'pembinaan'
      dimensi TEXT NOT NULL,
      judul TEXT NOT NULL,
      deskripsi TEXT NOT NULL,
      aksi_di_rumah TEXT NOT NULL,
      poin INTEGER DEFAULT 0,
      status_wali TEXT DEFAULT 'belum_didampingi', -- 'belum_didampingi' | 'didampingi'
      tanggapan_wali TEXT,
      tanggal_didampingi TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Table Tes Minat Bakat
  db.exec(`
    CREATE TABLE IF NOT EXISTS tes_minat_bakat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      siswa_id INTEGER NOT NULL,
      tipe_tes TEXT NOT NULL, -- 'riasec_digital' | 'eksternal_bk'
      tanggal_tes TEXT NOT NULL,
      skor_r INTEGER DEFAULT 0,
      skor_i INTEGER DEFAULT 0,
      skor_a INTEGER DEFAULT 0,
      skor_s INTEGER DEFAULT 0,
      skor_e INTEGER DEFAULT 0,
      skor_c INTEGER DEFAULT 0,
      top_codes TEXT,
      profil_karakteristik TEXT,
      rekomendasi_jurusan_smk TEXT,
      rekomendasi_kuliah TEXT,
      rekomendasi_karir TEXT,
      catatan_guru_bk TEXT,
      file_lampiran TEXT,
      nama_file_asli TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  const checkUser = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (checkUser && checkUser.count > 0) {
    return; // Sudah di-seed
  }

  const defaultPasswordHash = bcrypt.hashSync('password123', 10);

  // Seed Guru BK
  const insertUser = db.prepare(`
    INSERT INTO users (username, password, role, nama_lengkap, nomor_wa, email, spesialisasi)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    'ratna_bk',
    defaultPasswordHash,
    'bk',
    'Dra. Hj. Ratna Sari, M.Pd.',
    '081234567801',
    'ratna.bk@sekolah.sch.id',
    'Koordinator BK & Konseling Karir / Minat Bakat Studi Lanjut'
  );

  insertUser.run(
    'hendra_bk',
    defaultPasswordHash,
    'bk',
    'Hendra Wijaya, S.Pd., Kons.',
    '081234567802',
    'hendra.bk@sekolah.sch.id',
    'Konselor Pribadi-Sosial & Manajemen Emosi Siswa'
  );

  // Seed Siswa
  const insertSiswa = db.prepare(`
    INSERT INTO siswa (nisn, nama, kelas, jurusan, jenis_kelamin, tanggal_lahir, nama_wali, kontak_wali, guru_bk_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertSiswa.run(
    '0071234501',
    'Ahmad Pratama',
    'XII RPL 1',
    'Rekayasa Perangkat Lunak',
    'L',
    '2008-05-15',
    'Bapak Joko Pratama',
    '081398765431',
    1
  );

  insertSiswa.run(
    '0081234502',
    'Siti Nurhaliza',
    'XI TKJ 2',
    'Teknik Komputer & Jaringan',
    'P',
    '2008-11-20',
    'Ibu Mariana',
    '081398765432',
    2
  );

  insertSiswa.run(
    '0061234503',
    'Budi Santoso',
    'XII DKV 1',
    'Desain Komunikasi Visual',
    'L',
    '2007-09-08',
    'Bapak Agus Santoso',
    '081398765433',
    1
  );

  // Seed Akun Wali Murid (Login via NISN atau Username Wali)
  const insertWali = db.prepare(`
    INSERT INTO users (username, password, role, nama_lengkap, nomor_wa, email, siswa_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertWali.run(
    '0071234501',
    defaultPasswordHash,
    'wali',
    'Bapak Joko Pratama (Wali dari Ahmad Pratama)',
    '081398765431',
    'joko.pratama@gmail.com',
    1
  );

  insertWali.run(
    '0081234502',
    defaultPasswordHash,
    'wali',
    'Ibu Mariana (Wali dari Siti Nurhaliza)',
    '081398765432',
    'mariana.wali@gmail.com',
    2
  );

  insertWali.run(
    '0061234503',
    defaultPasswordHash,
    'wali',
    'Bapak Agus Santoso (Wali dari Budi Santoso)',
    '081398765433',
    'agus.santoso@gmail.com',
    3
  );

  // Seed Sampel Konsultasi
  const insertKonsul = db.prepare(`
    INSERT INTO konsultasi (siswa_id, wali_id, guru_bk_id, topik, tipe_sesi, tanggal, jam, catatan_wali, status, lokasi_ruang, link_zoom, passcode_zoom, hasil_konseling, rekomendasi_tindak_lanjut)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertKonsul.run(
    1, // Ahmad Pratama
    3, // Wali Ahmad
    1, // Dra. Ratna
    'Minat & Bakat / Jalur Studi Lanjut',
    'online_zoom',
    '2026-11-10',
    '09:00 - 10:00 WIB',
    'Ingin mendiskusikan peluang Ahmad melanjutkan ke Politeknik Negeri jurusan Teknik Informatika vs langsung bekerja magang industri.',
    'approved',
    'Daring Virtual',
    'https://zoom.us/j/98712345678?pwd=BKsekolah2026',
    'BK2026',
    null,
    null
  );

  insertKonsul.run(
    2, // Siti Nurhaliza
    4, // Wali Siti
    2, // Pak Hendra
    'Kendala Emosional & Penyesuaian Diri',
    'tatap_muka',
    '2026-11-08',
    '13:30 - 14:30 WIB',
    'Siti akhir-akhir ini tampak cemas dan kurang percaya diri menghadapi ujian sertifikasi kejuruan.',
    'approved',
    'Ruang Konseling BK 2, Gedung A Lantai 2',
    null,
    null,
    null,
    null
  );

  insertKonsul.run(
    3, // Budi Santoso
    5, // Wali Budi
    1, // Dra. Ratna
    'Minat & Bakat / Penjurusan Karir',
    'tatap_muka',
    '2026-10-25',
    '10:00 - 11:00 WIB',
    'Budi berminat membuka studio kreatif desain sendiri, kami ingin meminta pertimbangan kurikulum dan magang.',
    'completed',
    'Ruang Konseling BK 1',
    null,
    null,
    'Sesi berjalan sangat kondusif. Budi memiliki potensi visual-spasial yang luar biasa dan portofolio desain animasi yang kuat.',
    'Orang tua disarankan mendukung Budi mengikuti pameran karya industri kreatif dan sertifikasi Adobe Certified Professional.'
  );

  // Seed Sampel Character Logs
  const insertLog = db.prepare(`
    INSERT INTO character_logs (siswa_id, guru_bk_id, tanggal, kategori, dimensi, judul, deskripsi, aksi_di_rumah, poin, status_wali, tanggapan_wali, tanggal_didampingi)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLog.run(
    1, // Ahmad
    1, // Dra. Ratna
    '2026-11-02',
    'positif',
    'Gotong Royong & Empati',
    'Inisiatif Membantu Teman Seperjuangan Proyek Akhir',
    'Ahmad secara sukarela meluangkan waktu istirahat untuk mendampingi 2 rekannya yang kesulitan dalam pemrograman database Node.js.',
    'Berikan apresiasi verbal atas kebaikan hatinya. Tanyakan bagaimana perasaannya bisa membantu sesama teman.',
    15,
    'didampingi',
    'Terima kasih Ibu Ratna. Kami sudah memberikan pujian kepada Ahmad saat makan malam keluarga. Ahmad tampak sangat senang dan termotivasi.',
    '2026-11-03'
  );

  insertLog.run(
    1, // Ahmad
    1, // Dra. Ratna
    '2026-10-28',
    'pembinaan',
    'Kedisiplinan & Tanggung Jawab',
    'Keterlambatan Masuk Jam Pertama (2x dalam seminggu)',
    'Ahmad tiba di sekolah pukul 07.25 WIB karena begadang menyelesaikan coding hingga larut malam.',
    'Mohon bantuan Ayah/Ibu untuk menetapkan jam istirahat malam maksimal pukul 22.30 WIB dan mematikan perangkat laptop.',
    -5,
    'didampingi',
    'Sudah kami ingatkan dan sepakati jadwal tidur maksimal jam 22.00 malam. Kami juga batasi gadget di kamar.',
    '2026-10-29'
  );

  insertLog.run(
    2, // Siti
    2, // Hendra
    '2026-11-01',
    'positif',
    'Bernalar Kritis & Kreativitas',
    'Juara 2 Lomba Troubleshooting Jaringan Komputer',
    'Siti menunjukkan ketenangan luar biasa dan analisa logika cermat saat menyelesaikan kendala routing server.',
    'Rayakan pencapaian ini bersama keluarga kecil di rumah untuk menumbuhkan rasa percaya dirinya yang sempat turun.',
    20,
    'belum_didampingi',
    null,
    null
  );

  // Seed Sampel Tes Minat Bakat (Holland RIASEC)
  const insertTes = db.prepare(`
    INSERT INTO tes_minat_bakat (
      siswa_id, tipe_tes, tanggal_tes, skor_r, skor_i, skor_a, skor_s, skor_e, skor_c,
      top_codes, profil_karakteristik, rekomendasi_jurusan_smk, rekomendasi_kuliah, rekomendasi_karir, catatan_guru_bk
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertTes.run(
    1, // Ahmad Pratama
    'riasec_digital',
    '2026-10-15',
    18, // Realistic
    24, // Investigative
    12, // Artistic
    16, // Social
    14, // Enterprising
    20, // Conventional
    'IRC (Investigative - Realistic - Conventional)',
    'Ahmad memiliki tipe pemikir analitis yang sistematis dan menyukai pemecahan masalah teknis nyata. Ia bekerja secara presisi, menyukai keteraturan data, dan mahir dalam logika algoritma terstruktur.',
    JSON.stringify([
      'Rekayasa Perangkat Lunak (RPL)',
      'Sistem Informasi Jaringan & Aplikasi (SIJA)',
      'Teknik Elektronika Otomasi'
    ]),
    JSON.stringify([
      'Teknik Informatika / Computer Science',
      'Teknologi Rekayasa Perangkat Lunak (D4)',
      'Ilmu Komputer & Sistem Informasi'
    ]),
    JSON.stringify([
      'Software Engineer / Backend Developer',
      'Data Engineer / Database Administrator',
      'DevOps Engineer & System Architect'
    ]),
    'Sangat direkomendasikan untuk mengambil beasiswa prestasi di Politeknik Negeri atau universitas teknologi terkemuka. Potensi analitis di atas rata-rata.'
  );
}

module.exports = {
  db,
  initDatabase
};
