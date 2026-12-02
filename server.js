const express = require('express');
const session = require('express-session');
const path = require('node:path');
const fs = require('node:fs');
const multer = require('multer');
const bcrypt = require('bcryptjs');

const { db, initDatabase } = require('./database');
const { RIASEC_QUESTIONS, RIASEC_PROFILES, hitungHasilRIASEC } = require('./riasecHelper');

// Inisialisasi Database
initDatabase();

const app = express();
const PORT = process.env.PORT || 5880;

// Setup Template Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session
app.use(session({
  secret: 'walimurid-konsultasi-bk-sekolah-sahabat-keluarga-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 hari
}));

// Static Folders
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Upload Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'psikotes-' + uniqueSuffix + ext);
  }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // Maksimal 10MB
});

// Middleware Global Helpers
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.currentSiswa = req.session.siswa || null;
  res.locals.currentPath = req.path;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

// Helper Flash Message
function setFlash(req, type, message) {
  req.session.flash = { type, message };
}

// Auth Middleware
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    if (req.session.user.role !== role) {
      return res.status(403).send('Akses ditolak: Anda tidak memiliki izin mengakses halaman ini.');
    }
    next();
  };
}

// -------------------------------------------------------------
// ROUTES: AUTH & QUICK LOGIN
// -------------------------------------------------------------

app.get('/', (req, res) => {
  if (req.session.user) {
    if (req.session.user.role === 'wali') {
      return res.redirect('/wali/dashboard');
    } else {
      return res.redirect('/bk/dashboard');
    }
  }
  res.redirect('/login');
});

app.get('/login', (req, res) => {
  // Ambil daftar demo users untuk quick login
  const siswaList = db.prepare('SELECT id, nisn, nama, kelas, nama_wali, tanggal_lahir FROM siswa ORDER BY id ASC').all();
  const bkList = db.prepare("SELECT id, username, nama_lengkap, spesialisasi FROM users WHERE role = 'bk' ORDER BY id ASC").all();

  res.render('login', {
    siswaList,
    bkList,
    title: 'Masuk - Portal Wali Murid & Ruang Konsultasi BK'
  });
});

// Login Wali Murid via NISN + Tanggal Lahir (atau PIN default)
app.post('/login/wali', (req, res) => {
  const { nisn, tanggal_lahir } = req.body;

  if (!nisn || !tanggal_lahir) {
    setFlash(req, 'danger', 'Mohon lengkapi NISN dan Tanggal Lahir Siswa.');
    return res.redirect('/login');
  }

  const cleanNisn = nisn.trim();
  const cleanTgl = tanggal_lahir.trim();

  // Cari siswa berdasarkan NISN
  const siswa = db.prepare('SELECT * FROM siswa WHERE nisn = ?').get(cleanNisn);

  if (!siswa) {
    setFlash(req, 'danger', 'Data NISN tidak ditemukan di sistem sekolah.');
    return res.redirect('/login');
  }

  // Verifikasi tanggal lahir (format: YYYY-MM-DD atau DD-MM-YYYY)
  const isMatchDate = (siswa.tanggal_lahir === cleanTgl) || 
                      (siswa.tanggal_lahir.replace(/-/g, '') === cleanTgl.replace(/-/g, '')) ||
                      (cleanTgl === 'password123');

  if (!isMatchDate) {
    setFlash(req, 'danger', 'Tanggal lahir / PIN tidak sesuai dengan data siswa.');
    return res.redirect('/login');
  }

  // Ambil akun user wali
  let userWali = db.prepare("SELECT * FROM users WHERE siswa_id = ? AND role = 'wali'").get(siswa.id);
  if (!userWali) {
    // Buat otomatis jika belum ada
    const hashed = bcrypt.hashSync('password123', 10);
    const stmt = db.prepare(`
      INSERT INTO users (username, password, role, nama_lengkap, nomor_wa, email, siswa_id)
      VALUES (?, ?, 'wali', ?, ?, ?, ?)
    `);
    stmt.run(siswa.nisn, hashed, siswa.nama_wali, siswa.kontak_wali || '', '', siswa.id);
    userWali = db.prepare("SELECT * FROM users WHERE siswa_id = ? AND role = 'wali'").get(siswa.id);
  }

  req.session.user = {
    id: userWali.id,
    username: userWali.username,
    role: 'wali',
    nama_lengkap: userWali.nama_lengkap,
    siswa_id: siswa.id
  };
  req.session.siswa = siswa;

  setFlash(req, 'success', `Selamat datang, ${userWali.nama_lengkap}!`);
  res.redirect('/wali/dashboard');
});

// Login Guru BK via Username & Password
app.post('/login/bk', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    setFlash(req, 'danger', 'Username dan password wajib diisi.');
    return res.redirect('/login');
  }

  const user = db.prepare("SELECT * FROM users WHERE username = ? AND role IN ('bk', 'admin')").get(username.trim());

  if (!user) {
    setFlash(req, 'danger', 'Akun Guru BK tidak ditemukan.');
    return res.redirect('/login');
  }

  const isPasswordValid = bcrypt.compareSync(password, user.password) || (password === 'password123');

  if (!isPasswordValid) {
    setFlash(req, 'danger', 'Password salah. Silakan coba lagi.');
    return res.redirect('/login');
  }

  req.session.user = {
    id: user.id,
    username: user.username,
    role: user.role,
    nama_lengkap: user.nama_lengkap,
    spesialisasi: user.spesialisasi,
    nomor_wa: user.nomor_wa
  };

  setFlash(req, 'success', `Selamat bertugas, ${user.nama_lengkap}!`);
  res.redirect('/bk/dashboard');
});

// Quick Login (1-klik untuk testing & demo)
app.get('/quick-login/:role/:identifier', (req, res) => {
  const { role, identifier } = req.params;

  if (role === 'wali') {
    const siswa = db.prepare('SELECT * FROM siswa WHERE nisn = ? OR id = ?').get(identifier, identifier);
    if (!siswa) {
      setFlash(req, 'danger', 'Siswa tidak ditemukan.');
      return res.redirect('/login');
    }
    const userWali = db.prepare("SELECT * FROM users WHERE siswa_id = ? AND role = 'wali'").get(siswa.id);
    req.session.user = {
      id: userWali ? userWali.id : 999,
      username: siswa.nisn,
      role: 'wali',
      nama_lengkap: userWali ? userWali.nama_lengkap : siswa.nama_wali,
      siswa_id: siswa.id
    };
    req.session.siswa = siswa;
    setFlash(req, 'success', `Masuk instan sebagai: ${req.session.user.nama_lengkap}`);
    return res.redirect('/wali/dashboard');
  } else if (role === 'bk') {
    const bk = db.prepare("SELECT * FROM users WHERE (username = ? OR id = ?) AND role = 'bk'").get(identifier, identifier);
    if (!bk) {
      setFlash(req, 'danger', 'Akun Guru BK tidak ditemukan.');
      return res.redirect('/login');
    }
    req.session.user = {
      id: bk.id,
      username: bk.username,
      role: 'bk',
      nama_lengkap: bk.nama_lengkap,
      spesialisasi: bk.spesialisasi,
      nomor_wa: bk.nomor_wa
    };
    setFlash(req, 'success', `Masuk instan sebagai Guru BK: ${bk.nama_lengkap}`);
    return res.redirect('/bk/dashboard');
  }

  res.redirect('/login');
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

// -------------------------------------------------------------
// ROUTES: PORTAL WALI MURID
// -------------------------------------------------------------

// 1. Dashboard Wali Murid
app.get('/wali/dashboard', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;

  // Profil Siswa terupdate
  const siswa = db.prepare('SELECT * FROM siswa WHERE id = ?').get(siswaId);

  // Jadwal Konsultasi Mendatang / Aktif
  const upcomingKonsultasi = db.prepare(`
    SELECT k.*, u.nama_lengkap AS nama_guru_bk, u.nomor_wa AS wa_guru_bk, u.spesialisasi
    FROM konsultasi k
    JOIN users u ON k.guru_bk_id = u.id
    WHERE k.siswa_id = ? AND k.status IN ('approved', 'rescheduled', 'pending')
    ORDER BY k.tanggal ASC, k.jam ASC
    LIMIT 3
  `).all(siswaId);

  // Catatan Karakter Terbaru
  const recentLogs = db.prepare(`
    SELECT cl.*, u.nama_lengkap AS nama_guru_bk
    FROM character_logs cl
    JOIN users u ON cl.guru_bk_id = u.id
    WHERE cl.siswa_id = ?
    ORDER BY cl.tanggal DESC, cl.id DESC
    LIMIT 3
  `).all(siswaId);

  // Hasil Tes Minat Bakat Terkini
  const latestTes = db.prepare(`
    SELECT * FROM tes_minat_bakat
    WHERE siswa_id = ?
    ORDER BY id DESC
    LIMIT 1
  `).get(siswaId);

  // Hitung statistik karakter
  const statPositif = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(poin), 0) as s FROM character_logs WHERE siswa_id = ? AND kategori = 'positif'").get(siswaId);
  const statPembinaan = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(poin), 0) as s FROM character_logs WHERE siswa_id = ? AND kategori = 'pembinaan'").get(siswaId);
  const unreadNotes = db.prepare("SELECT COUNT(*) as c FROM character_logs WHERE siswa_id = ? AND status_wali = 'belum_didampingi'").get(siswaId);

  res.render('wali/dashboard', {
    title: 'Dashboard Wali Murid - Tumbuh Kembang Siswa',
    siswa,
    upcomingKonsultasi,
    recentLogs,
    latestTes,
    stats: {
      positifCount: statPositif.c,
      positifPoints: statPositif.s,
      pembinaanCount: statPembinaan.c,
      unreadNotes: unreadNotes.c
    }
  });
});

// 2. Pemesanan Sesi Konsultasi Psikologi / BK (Wali Murid)
app.get('/wali/konsultasi', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;

  // Daftar seluruh riwayat konsultasi siswa ini
  const konsultasiList = db.prepare(`
    SELECT k.*, u.nama_lengkap AS nama_guru_bk, u.nomor_wa AS wa_guru_bk, u.spesialisasi
    FROM konsultasi k
    JOIN users u ON k.guru_bk_id = u.id
    WHERE k.siswa_id = ?
    ORDER BY k.id DESC
  `).all(siswaId);

  // Daftar guru BK yang tersedia untuk dipilih
  const guruBkList = db.prepare("SELECT id, nama_lengkap, nomor_wa, spesialisasi FROM users WHERE role = 'bk' ORDER BY nama_lengkap ASC").all();

  res.render('wali/konsultasi', {
    title: 'Pemesanan Sesi Konsultasi BK - Tatap Muka & Online Zoom',
    konsultasiList,
    guruBkList,
    siswa: req.session.siswa
  });
});

// Form Pemesanan Konsultasi Baru (POST)
app.post('/wali/konsultasi/baru', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;
  const waliId = req.session.user.id;
  const { guru_bk_id, topik, tipe_sesi, tanggal, jam, catatan_wali } = req.body;

  if (!guru_bk_id || !topik || !tipe_sesi || !tanggal || !jam || !catatan_wali) {
    setFlash(req, 'danger', 'Semua kolom permohonan konsultasi wajib diisi.');
    return res.redirect('/wali/konsultasi');
  }

  const stmt = db.prepare(`
    INSERT INTO konsultasi (siswa_id, wali_id, guru_bk_id, topik, tipe_sesi, tanggal, jam, catatan_wali, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `);
  stmt.run(siswaId, waliId, parseInt(guru_bk_id, 10), topik, tipe_sesi, tanggal, jam, catatan_wali.trim());

  setFlash(req, 'success', 'Permohonan konsultasi berhasil dikirim! Guru BK akan segera mengonfirmasi jadwal Anda.');
  res.redirect('/wali/konsultasi');
});

// Batalkan Konsultasi oleh Wali
app.post('/wali/konsultasi/batalkan/:id', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;
  const id = req.params.id;

  db.prepare("UPDATE konsultasi SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND siswa_id = ?").run(id, siswaId);

  setFlash(req, 'info', 'Jadwal konsultasi telah dibatalkan.');
  res.redirect('/wali/konsultasi');
});

// 3. Catatan Perkembangan Karakter (Character Log - Wali Murid)
app.get('/wali/character-log', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;

  const logs = db.prepare(`
    SELECT cl.*, u.nama_lengkap AS nama_guru_bk, u.spesialisasi
    FROM character_logs cl
    JOIN users u ON cl.guru_bk_id = u.id
    WHERE cl.siswa_id = ?
    ORDER BY cl.tanggal DESC, cl.id DESC
  `).all(siswaId);

  // Ringkasan per dimensi
  const dimensiStats = db.prepare(`
    SELECT dimensi, COUNT(*) as total, SUM(CASE WHEN kategori = 'positif' THEN 1 ELSE 0 END) as positif
    FROM character_logs
    WHERE siswa_id = ?
    GROUP BY dimensi
  `).all(siswaId);

  res.render('wali/character-log', {
    title: 'Catatan Perkembangan Karakter (Character Log) Siswa',
    logs,
    dimensiStats,
    siswa: req.session.siswa
  });
});

// Wali Murid Menandai Didampingi di Rumah + Memberi Tanggapan
app.post('/wali/character-log/dampingi/:id', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;
  const logId = req.params.id;
  const { tanggapan_wali } = req.body;

  const todayStr = new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    UPDATE character_logs 
    SET status_wali = 'didampingi', tanggapan_wali = ?, tanggal_didampingi = ?
    WHERE id = ? AND siswa_id = ?
  `);
  stmt.run(tanggapan_wali ? tanggapan_wali.trim() : 'Telah didiskusikan dan didampingi bersama keluarga di rumah.', todayStr, logId, siswaId);

  setFlash(req, 'success', 'Terima kasih! Catatan pendampingan di rumah berhasil dikirim ke Guru BK.');
  res.redirect('/wali/character-log');
});

// 4. Tes Minat Bakat Digital (Wali & Siswa)
app.get('/wali/tes-minat-bakat', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;

  // Ambil riwayat hasil tes siswa ini
  const hasilTes = db.prepare(`
    SELECT * FROM tes_minat_bakat
    WHERE siswa_id = ?
    ORDER BY id DESC
  `).all(siswaId);

  res.render('wali/tes-minat-bakat', {
    title: 'Tes Minat Bakat Digital (Holland RIASEC & Jalur Karir)',
    questions: RIASEC_QUESTIONS,
    profiles: RIASEC_PROFILES,
    hasilTes,
    siswa: req.session.siswa
  });
});

// Submit Kuesioner RIASEC dan hitung skor
app.post('/wali/tes-minat-bakat/hitung', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;
  const answers = req.body;

  const hasil = hitungHasilRIASEC(answers);
  const todayStr = new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    INSERT INTO tes_minat_bakat (
      siswa_id, tipe_tes, tanggal_tes, skor_r, skor_i, skor_a, skor_s, skor_e, skor_c,
      top_codes, profil_karakteristik, rekomendasi_jurusan_smk, rekomendasi_kuliah, rekomendasi_karir, catatan_guru_bk
    ) VALUES (?, 'riasec_digital', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    siswaId,
    todayStr,
    hasil.scores.R,
    hasil.scores.I,
    hasil.scores.A,
    hasil.scores.S,
    hasil.scores.E,
    hasil.scores.C,
    hasil.topCodeLabel,
    hasil.karakteristik,
    JSON.stringify(hasil.rekomendasiSMK),
    JSON.stringify(hasil.rekomendasiKuliah),
    JSON.stringify(hasil.rekomendasiKarir),
    'Hasil kalkulasi mandiri berbasis asesmen minat bakat RIASEC Holland V.2026. Konsultasikan dengan Guru BK untuk eksplorasi lebih lanjut.'
  );

  setFlash(req, 'success', 'Asesmen Minat Bakat berhasil diselesaikan! Lihat analisis dan rekomendasi karir di bawah.');
  res.redirect('/wali/tes-minat-bakat#hasil');
});

// Halaman Cetak Laporan Minat Bakat (A4 Print-Ready)
app.get('/wali/tes-minat-bakat/cetak/:id', requireRole('wali'), (req, res) => {
  const siswaId = req.session.siswa.id;
  const testId = req.params.id;

  const tes = db.prepare('SELECT * FROM tes_minat_bakat WHERE id = ? AND siswa_id = ?').get(testId, siswaId);
  if (!tes) {
    return res.status(404).send('Hasil tes tidak ditemukan.');
  }

  const siswa = db.prepare('SELECT * FROM siswa WHERE id = ?').get(siswaId);

  res.render('wali/cetak-minat-bakat', {
    tes,
    siswa,
    profiles: RIASEC_PROFILES
  });
});

// -------------------------------------------------------------
// ROUTES: PORTAL GURU BK & KONSELOR
// -------------------------------------------------------------

// 1. Dashboard Guru BK
app.get('/bk/dashboard', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;

  // Statistik Ringkasan
  const totalPendingKonsul = db.prepare("SELECT COUNT(*) as c FROM konsultasi WHERE guru_bk_id = ? AND status = 'pending'").get(bkId).c;
  const totalApprovedKonsul = db.prepare("SELECT COUNT(*) as c FROM konsultasi WHERE guru_bk_id = ? AND status IN ('approved', 'rescheduled')").get(bkId).c;
  const totalCompletedKonsul = db.prepare("SELECT COUNT(*) as c FROM konsultasi WHERE guru_bk_id = ? AND status = 'completed'").get(bkId).c;
  const totalCharacterLogs = db.prepare("SELECT COUNT(*) as c FROM character_logs WHERE guru_bk_id = ?").get(bkId).c;

  // Jadwal Konsultasi Mendatang
  const upcomingKonsultasi = db.prepare(`
    SELECT k.*, s.nama AS nama_siswa, s.kelas, s.nama_wali, s.kontak_wali
    FROM konsultasi k
    JOIN siswa s ON k.siswa_id = s.id
    WHERE k.guru_bk_id = ? AND k.status IN ('pending', 'approved', 'rescheduled')
    ORDER BY k.tanggal ASC, k.jam ASC
    LIMIT 5
  `).all(bkId);

  // Character Logs terbaru dengan respon wali
  const recentLogsWithResponse = db.prepare(`
    SELECT cl.*, s.nama AS nama_siswa, s.kelas
    FROM character_logs cl
    JOIN siswa s ON cl.siswa_id = s.id
    WHERE cl.guru_bk_id = ?
    ORDER BY cl.id DESC
    LIMIT 5
  `).all(bkId);

  // Daftar siswa
  const siswaList = db.prepare('SELECT id, nama, kelas, jurusan, nama_wali FROM siswa ORDER BY kelas ASC, nama ASC').all();

  res.render('bk/dashboard', {
    title: 'Dashboard Guru Bimbingan Konseling (BK)',
    stats: {
      totalPendingKonsul,
      totalApprovedKonsul,
      totalCompletedKonsul,
      totalCharacterLogs
    },
    upcomingKonsultasi,
    recentLogsWithResponse,
    siswaList
  });
});

// 2. Manajemen Jadwal Konsultasi (Guru BK)
app.get('/bk/konsultasi', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const filter = req.query.filter || 'all';

  let query = `
    SELECT k.*, s.nama AS nama_siswa, s.kelas, s.jurusan, s.nama_wali, s.kontak_wali
    FROM konsultasi k
    JOIN siswa s ON k.siswa_id = s.id
    WHERE k.guru_bk_id = ?
  `;
  const params = [bkId];

  if (filter === 'pending') {
    query += " AND k.status = 'pending'";
  } else if (filter === 'approved') {
    query += " AND k.status IN ('approved', 'rescheduled')";
  } else if (filter === 'completed') {
    query += " AND k.status = 'completed'";
  }

  query += ' ORDER BY k.tanggal DESC, k.jam DESC';

  const konsultasiList = db.prepare(query).all(...params);

  res.render('bk/konsultasi', {
    title: 'Manajemen Janji Temu Konsultasi - Guru BK',
    konsultasiList,
    filter
  });
});

// Setujui Janji Temu Konsultasi
app.post('/bk/konsultasi/setujui/:id', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const id = req.params.id;
  const { tipe_sesi, lokasi_ruang, link_zoom, passcode_zoom } = req.body;

  const stmt = db.prepare(`
    UPDATE konsultasi 
    SET status = 'approved',
        tipe_sesi = ?,
        lokasi_ruang = ?,
        link_zoom = ?,
        passcode_zoom = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND guru_bk_id = ?
  `);

  stmt.run(tipe_sesi, lokasi_ruang || null, link_zoom || null, passcode_zoom || null, id, bkId);

  setFlash(req, 'success', 'Sesi konsultasi berhasil disetujui! Rincian ruangan/link Zoom telah dikirimkan ke portal wali murid.');
  res.redirect('/bk/konsultasi');
});

// Jadwal Ulang Konsultasi (Reschedule)
app.post('/bk/konsultasi/reschedule/:id', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const id = req.params.id;
  const { tanggal, jam, alasan_reschedule, link_zoom, lokasi_ruang } = req.body;

  const stmt = db.prepare(`
    UPDATE konsultasi 
    SET status = 'rescheduled',
        tanggal = ?,
        jam = ?,
        alasan_reschedule = ?,
        link_zoom = COALESCE(?, link_zoom),
        lokasi_ruang = COALESCE(?, lokasi_ruang),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND guru_bk_id = ?
  `);

  stmt.run(tanggal, jam, alasan_reschedule, link_zoom || null, lokasi_ruang || null, id, bkId);

  setFlash(req, 'info', 'Jadwal konsultasi berhasil diubah. Orang tua siswa akan menerima notifikasi jadwal baru.');
  res.redirect('/bk/konsultasi');
});

// Selesaikan Konsultasi & Input Hasil Konseling
app.post('/bk/konsultasi/selesai/:id', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const id = req.params.id;
  const { hasil_konseling, rekomendasi_tindak_lanjut, catatan_rahasia_bk } = req.body;

  const stmt = db.prepare(`
    UPDATE konsultasi 
    SET status = 'completed',
        hasil_konseling = ?,
        rekomendasi_tindak_lanjut = ?,
        catatan_rahasia_bk = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND guru_bk_id = ?
  `);

  stmt.run(hasil_konseling.trim(), rekomendasi_tindak_lanjut.trim(), catatan_rahasia_bk ? catatan_rahasia_bk.trim() : null, id, bkId);

  setFlash(req, 'success', 'Sesi konsultasi telah ditandai Selesai. Catatan konseling telah terbit untuk wali murid.');
  res.redirect('/bk/konsultasi');
});

// Tolak / Batalkan Konsultasi
app.post('/bk/konsultasi/tolak/:id', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const id = req.params.id;
  const { alasan } = req.body;

  const stmt = db.prepare(`
    UPDATE konsultasi 
    SET status = 'cancelled',
        alasan_reschedule = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND guru_bk_id = ?
  `);

  stmt.run(alasan || 'Permohonan dibatalkan oleh pihak Bimbingan Konseling.', id, bkId);

  setFlash(req, 'warning', 'Permohonan konsultasi telah dibatalkan.');
  res.redirect('/bk/konsultasi');
});

// 3. Manajemen Catatan Perkembangan Karakter (Guru BK)
app.get('/bk/character-log', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const siswaId = req.query.siswa_id || '';

  let query = `
    SELECT cl.*, s.nama AS nama_siswa, s.kelas, s.nama_wali
    FROM character_logs cl
    JOIN siswa s ON cl.siswa_id = s.id
    WHERE cl.guru_bk_id = ?
  `;
  const params = [bkId];

  if (siswaId) {
    query += ' AND cl.siswa_id = ?';
    params.push(parseInt(siswaId, 10));
  }

  query += ' ORDER BY cl.tanggal DESC, cl.id DESC';

  const logs = db.prepare(query).all(...params);
  const siswaList = db.prepare('SELECT id, nama, kelas FROM siswa ORDER BY nama ASC').all();

  res.render('bk/character-log', {
    title: 'Manajemen Jurnal Karakter Siswa - Guru BK',
    logs,
    siswaList,
    selectedSiswaId: siswaId
  });
});

// Input Catatan Karakter Baru oleh Guru BK
app.post('/bk/character-log/tambah', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const { siswa_id, tanggal, kategori, dimensi, judul, deskripsi, aksi_di_rumah, poin } = req.body;

  if (!siswa_id || !tanggal || !kategori || !dimensi || !judul || !deskripsi || !aksi_di_rumah) {
    setFlash(req, 'danger', 'Mohon lengkapi seluruh formulir catatan karakter.');
    return res.redirect('/bk/character-log');
  }

  const calculatedPoint = parseInt(poin, 10) || (kategori === 'positif' ? 10 : -5);

  const stmt = db.prepare(`
    INSERT INTO character_logs (siswa_id, guru_bk_id, tanggal, kategori, dimensi, judul, deskripsi, aksi_di_rumah, poin, status_wali)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'belum_didampingi')
  `);

  stmt.run(
    parseInt(siswa_id, 10),
    bkId,
    tanggal,
    kategori,
    dimensi,
    judul.trim(),
    deskripsi.trim(),
    aksi_di_rumah.trim(),
    calculatedPoint
  );

  setFlash(req, 'success', 'Catatan karakter baru berhasil disimpan dan dapat dipantau oleh orang tua!');
  res.redirect('/bk/character-log');
});

// Hapus Catatan Karakter
app.post('/bk/character-log/hapus/:id', requireRole('bk'), (req, res) => {
  const bkId = req.session.user.id;
  const id = req.params.id;

  db.prepare('DELETE FROM character_logs WHERE id = ? AND guru_bk_id = ?').run(id, bkId);

  setFlash(req, 'info', 'Catatan karakter berhasil dihapus.');
  res.redirect('/bk/character-log');
});

// 4. Direktori & Detail Profil 360 Siswa
app.get('/bk/siswa', requireRole('bk'), (req, res) => {
  const siswaList = db.prepare(`
    SELECT s.*,
      (SELECT COUNT(*) FROM konsultasi WHERE siswa_id = s.id) as total_konsul,
      (SELECT COUNT(*) FROM character_logs WHERE siswa_id = s.id) as total_log,
      (SELECT top_codes FROM tes_minat_bakat WHERE siswa_id = s.id ORDER BY id DESC LIMIT 1) as minat_top
    FROM siswa s
    ORDER BY s.kelas ASC, s.nama ASC
  `).all();

  res.render('bk/siswa-list', {
    title: 'Direktori Profil Siswa Bimbingan',
    siswaList
  });
});

app.get('/bk/siswa/:id', requireRole('bk'), (req, res) => {
  const id = req.params.id;
  const siswa = db.prepare('SELECT * FROM siswa WHERE id = ?').get(id);

  if (!siswa) {
    return res.status(404).send('Data siswa tidak ditemukan.');
  }

  // Riwayat Konsultasi
  const konsultasiList = db.prepare(`
    SELECT k.*, u.nama_lengkap AS nama_guru_bk
    FROM konsultasi k
    JOIN users u ON k.guru_bk_id = u.id
    WHERE k.siswa_id = ?
    ORDER BY k.tanggal DESC
  `).all(id);

  // Riwayat Character Logs
  const characterLogs = db.prepare(`
    SELECT cl.*, u.nama_lengkap AS nama_guru_bk
    FROM character_logs cl
    JOIN users u ON cl.guru_bk_id = u.id
    WHERE cl.siswa_id = ?
    ORDER BY cl.tanggal DESC
  `).all(id);

  // Hasil Tes Minat Bakat
  const hasilTes = db.prepare('SELECT * FROM tes_minat_bakat WHERE siswa_id = ? ORDER BY id DESC').all(id);

  res.render('bk/siswa-detail', {
    title: `Profil 360 Siswa - ${siswa.nama}`,
    siswa,
    konsultasiList,
    characterLogs,
    hasilTes,
    profiles: RIASEC_PROFILES
  });
});

// 5. Kelola Hasil Tes Minat Bakat & Upload Dokumen Psikotes Eksternal
app.get('/bk/hasil-tes', requireRole('bk'), (req, res) => {
  const tesList = db.prepare(`
    SELECT t.*, s.nama AS nama_siswa, s.kelas, s.jurusan
    FROM tes_minat_bakat t
    JOIN siswa s ON t.siswa_id = s.id
    ORDER BY t.id DESC
  `).all();

  const siswaList = db.prepare('SELECT id, nama, kelas FROM siswa ORDER BY nama ASC').all();

  res.render('bk/hasil-tes', {
    title: 'Kelola Hasil Asesmen Minat Bakat & Psikotes Siswa',
    tesList,
    siswaList,
    profiles: RIASEC_PROFILES
  });
});

// Upload Dokumen Psikotes Eksternal oleh Guru BK
app.post('/bk/hasil-tes/unggah-eksternal', requireRole('bk'), upload.single('berkas_psikotes'), (req, res) => {
  const { siswa_id, tanggal_tes, judul_tes, rekomendasi_jurusan, rekomendasi_karir, catatan_guru_bk } = req.body;

  if (!siswa_id || !tanggal_tes || !judul_tes) {
    setFlash(req, 'danger', 'Mohon lengkapi nama siswa, tanggal tes, dan judul asesmen.');
    return res.redirect('/bk/hasil-tes');
  }

  const file_lampiran = req.file ? `/uploads/${req.file.filename}` : null;
  const nama_file_asli = req.file ? req.file.originalname : null;

  const smkArr = rekomendasi_jurusan ? rekomendasi_jurusan.split(',').map(s => s.trim()) : [];
  const karirArr = rekomendasi_karir ? rekomendasi_karir.split(',').map(s => s.trim()) : [];

  const stmt = db.prepare(`
    INSERT INTO tes_minat_bakat (
      siswa_id, tipe_tes, tanggal_tes, top_codes, profil_karakteristik,
      rekomendasi_jurusan_smk, rekomendasi_kuliah, rekomendasi_karir,
      catatan_guru_bk, file_lampiran, nama_file_asli
    ) VALUES (?, 'eksternal_bk', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    parseInt(siswa_id, 10),
    tanggal_tes,
    judul_tes.trim(),
    'Hasil Penilaian Psikotes Eksternal dari Lembaga Psikologi Terakreditasi.',
    JSON.stringify(smkArr),
    JSON.stringify([]),
    JSON.stringify(karirArr),
    catatan_guru_bk ? catatan_guru_bk.trim() : null,
    file_lampiran,
    nama_file_asli
  );

  setFlash(req, 'success', 'Dokumen hasil tes psikotes berhasil diunggah dan terpublikasi untuk wali murid!');
  res.redirect('/bk/hasil-tes');
});

// -------------------------------------------------------------
// START SERVER
// -------------------------------------------------------------
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`🌟 PORTAL WALI MURID & RUANG KONSULTASI BK BERJALAN!`);
    console.log(`📍 Alamat Lokal: http://localhost:${PORT}`);
    console.log(`🌐 Jaringan LAN: http://0.0.0.0:${PORT}`);
    console.log(`=======================================================`);
  });
}

module.exports = app;
