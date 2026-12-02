/**
 * Helper Evaluasi Minat & Bakat Holland RIASEC
 * Dirancang untuk jenjang SMK / SMA / Persiapan Karir Masa Depan
 */

const RIASEC_QUESTIONS = [
  // Realistic (R) - Praktis, Teknik, Fisik, Alat
  { id: 1, dim: 'R', text: 'Membongkar, memperbaiki mesin motor, instalasi listrik, atau perangkat elektronik yang rusak.' },
  { id: 2, dim: 'R', text: 'Merakit komponen komputer, server fisik, atau perangkat keras jaringan (hardware).' },
  { id: 3, dim: 'R', text: 'Bekerja dengan perkakas tangan, mesin produksi, atau kegiatan luar ruangan (outdoor).' },
  { id: 4, dim: 'R', text: 'Menggambar sketsa teknik bangunan atau membuat model benda 3 dimensi secara fisik.' },
  { id: 5, dim: 'R', text: 'Mengoperasikan instrumen laboratorium teknik atau peralatan mekanik otomotif.' },

  // Investigative (I) - Analitis, Sains, Riset, Logika Pemrograman
  { id: 6, dim: 'I', text: 'Memecahkan teka-teki logika yang rumit, matematika terapan, atau algoritma coding.' },
  { id: 7, dim: 'I', text: 'Mencari tahu penyebab mendalam suatu error/bug software dan bereksperimen memperbaikinya.' },
  { id: 8, dim: 'I', text: 'Membaca artikel ilmiah, teknologi kecerdasan buatan (AI), atau penemuan sains terbaru.' },
  { id: 9, dim: 'I', text: 'Menganalisis data, grafik statistik tren, atau pola perilaku sistem komputer.' },
  { id: 10, dim: 'I', text: 'Melakukan riset mandiri untuk menemukan solusi paling efisien terhadap suatu masalah.' },

  // Artistic (A) - Kreatif, Desain Visual, Media, Imajinasi
  { id: 11, dim: 'A', text: 'Mendesain poster visual, logo, infografis, atau ilustrasi digital (Photoshop/Canva/Figma).' },
  { id: 12, dim: 'A', text: 'Mengambil video sinematik, mengedit reels/TikTok kreatif, dan membuat efek visual.' },
  { id: 13, dim: 'A', text: 'Menulis cerita fiksi, skrip video, puisi, atau artikel opini yang menggugah emosi pembaca.' },
  { id: 14, dim: 'A', text: 'Menciptakan konsep desain antarmuka aplikasi (UI/UX) yang estetik dan nyaman dipandang.' },
  { id: 15, dim: 'A', text: 'Mengekspresikan ide orisinal tanpa terikat pada aturan baku yang kaku.' },

  // Social (S) - Mengajar, Menolong, Komunikasi, Pelayanan
  { id: 16, dim: 'S', text: 'Menjelaskan materi pelajaran yang sulit kepada teman hingga mereka benar-benar paham.' },
  { id: 17, dim: 'S', text: 'Mendengarkan curahan hati (curhat) teman dan memberikan dukungan semangat serta saran bijak.' },
  { id: 18, dim: 'S', text: 'Terlibat aktif dalam bakti sosial, relawan PMI, atau kepanitiaan OSIS/kegiatan masyarakat.' },
  { id: 19, dim: 'S', text: 'Bekerja dalam kelompok kolaboratif daripada menyendiri di depan meja.' },
  { id: 20, dim: 'S', text: 'Membantu memediasi perselisihan atau menciptakan suasana rukun di lingkungan pertemanan.' },

  // Enterprising (E) - Kepemimpinan, Bisnis, Persuasi, Manajemen
  { id: 21, dim: 'E', text: 'Memimpin tim proyek, membagi tugas ke anggota, dan mengarahkan target keberhasilan.' },
  { id: 22, dim: 'E', text: 'Menjual produk atau jasa, mempromosikan barang dagangan, dan bernegosiasi harga.' },
  { id: 23, dim: 'E', text: 'Membuat perencanaan bisnis (business plan) atau ide startup teknologi baru.' },
  { id: 24, dim: 'E', text: 'Berbicara di depan umum, presentasi gagasan, atau mempengaruhi keputusan orang lain.' },
  { id: 25, dim: 'E', text: 'Mengambil risiko terukur dan berani memulai inisiatif baru demi mencapai kesuksesan.' },

  // Conventional (C) - Keteraturan, Data Administrasi, Prosedur Presisi
  { id: 26, dim: 'C', text: 'Menata file berkas dokumen, folder komputer, atau catatan secara sangat rapi dan berurutan.' },
  { id: 27, dim: 'C', text: 'Mencatat pembukuan keuangan pemasukan dan pengeluaran secara teliti tanpa selisih sen.' },
  { id: 28, dim: 'C', text: 'Membuat jadwal kegiatan harian yang terstruktur dan mematuhi checklist satu per satu.' },
  { id: 29, dim: 'C', text: 'Bekerja dengan aturan standar operasional prosedur (SOP) yang jelas dan baku.' },
  { id: 30, dim: 'C', text: 'Mengelola database spreadsheet Excel yang memerlukan ketelitian input angka tinggi.' }
];

const RIASEC_PROFILES = {
  R: {
    nama: 'Realistic (Praktikal & Teknis)',
    sifat: 'Praktis, mekanik, berorientasi tindakan nyata, menyukai alat kerja, fisik, dan mesin.',
    warna: 'emerald'
  },
  I: {
    nama: 'Investigative (Analitis & Peneliti)',
    sifat: 'Analitis, intelektual, berorientasi logika ilmiah, menyukai sains, observasi mendalam, dan pemecahan algoritma.',
    warna: 'blue'
  },
  A: {
    nama: 'Artistic (Kreatif & Ekspresif)',
    sifat: 'Imajinatif, orisinal, ekspresif, menyukai desain visual, estetika, media digital, dan konsep inovatif.',
    warna: 'purple'
  },
  S: {
    nama: 'Social (Sosial & Kolaboratif)',
    sifat: 'Empatis, kooperatif, suka membimbing, mengajar, membantu sesama, dan membangun hubungan antarmanusia.',
    warna: 'amber'
  },
  E: {
    nama: 'Enterprising (Pemimpin & Wirausaha)',
    sifat: 'Ambisius, percaya diri, persuasif, memiliki jiwa kepemimpinan, negosiasi, dan bisnis komersial.',
    warna: 'rose'
  },
  C: {
    nama: 'Conventional (Terstruktur & Presisi)',
    sifat: 'Tertib, detail, teliti, menyukai prosedur baku, pengarsipan data, pembukuan, dan manajemen sistematis.',
    warna: 'cyan'
  }
};

function hitungHasilRIASEC(answers) {
  // answers: objek { "1": 3, "2": 5, ... } atau array nilai (1-5)
  const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  RIASEC_QUESTIONS.forEach(q => {
    const val = parseInt(answers[q.id] || answers[`q_${q.id}`] || 0, 10);
    if (!isNaN(val) && val > 0) {
      scores[q.dim] += val;
    }
  });

  // Urutkan dimensi berdasarkan skor tertinggi
  const sorted = Object.keys(scores)
    .map(key => ({ dim: key, score: scores[key] }))
    .sort((a, b) => b.score - a.score);

  const top3 = sorted.slice(0, 3);
  const topCode = top3.map(item => item.dim).join('');
  const topCodeWithNames = top3.map(item => `${item.dim} (${RIASEC_PROFILES[item.dim].nama.split(' ')[0]})`).join(' - ');

  // Generate Karakteristik
  const p1 = RIASEC_PROFILES[top3[0].dim];
  const p2 = RIASEC_PROFILES[top3[1].dim];
  const karakteristik = `Anak menunjukkan kecenderungan dominan pada tipe ${p1.nama}, dipadukan dengan karakteristik ${p2.nama}. Cenderung ${p1.sifat.toLowerCase()} serta ${p2.sifat.toLowerCase()}`;

  // Rekomendasi Jurusan SMK & Kuliah & Karir berdasarkan kombinasi
  const rekomendasi = getRekomendasiKarir(top3[0].dim, top3[1].dim);

  return {
    scores,
    top3,
    topCode,
    topCodeLabel: `${topCode} (${topCodeWithNames})`,
    karakteristik,
    rekomendasiSMK: rekomendasi.smk,
    rekomendasiKuliah: rekomendasi.kuliah,
    rekomendasiKarir: rekomendasi.karir
  };
}

function getRekomendasiKarir(dim1, dim2) {
  const pair = `${dim1}${dim2}`;

  const database = {
    RI: {
      smk: ['Rekayasa Perangkat Lunak (RPL)', 'Teknik Komputer & Jaringan (TKJ)', 'Teknik Mekatronika & Otomasi'],
      kuliah: ['Teknik Informatika / Ilmu Komputer', 'Teknik Elektro / Robotika', 'Rekayasa Perangkat Lunak Terapan (D4)'],
      karir: ['Software Engineer / System Architect', 'DevOps & Network Security Specialist', 'IoT & Embedded System Engineer']
    },
    RC: {
      smk: ['Teknik Komputer & Jaringan', 'Teknik Otomasi Industri', 'Teknik Logistik & Distribusi'],
      kuliah: ['Sistem Informasi', 'Teknik Industri', 'Teknologi Informasi'],
      karir: ['System Administrator / Network Engineer', 'Quality Assurance (QA) Inspector', 'Technical Support Specialist']
    },
    RA: {
      smk: ['Desain Komunikasi Visual (DKV)', 'Animasi & Game Development', 'Teknik Grafika & Percetakan'],
      kuliah: ['Desain Produk', 'Teknologi Game & Multimedia', 'Arsitektur'],
      karir: ['Game Developer / Level Designer', '3D CAD Modeler', 'Technical Animator / Multimedia Specialist']
    },
    IR: {
      smk: ['Rekayasa Perangkat Lunak (RPL)', 'Sistem Informasi Jaringan & Aplikasi (SIJA)', 'Teknik Elektronika Industri'],
      kuliah: ['Ilmu Komputer / Computer Science', 'Artificial Intelligence & Data Science', 'Teknik Biomedis'],
      karir: ['AI / Machine Learning Engineer', 'Data Scientist / Data Analyst', 'Research & Development (R&D) Specialist']
    },
    IA: {
      smk: ['Pengembangan Perangkat Lunak & Gim', 'Desain Komunikasi Visual', 'Animasi 3D'],
      kuliah: ['Interaksi Manusia & Komputer (HCI / UI/UX)', 'Teknik Informatika Multimedia', 'Desain Komunikasi Visual Terapan'],
      karir: ['UI/UX Researcher & Product Designer', 'Game Concept Artist / Logic Programmer', 'Creative Data Storyteller']
    },
    IS: {
      smk: ['Layanan Perbankan Syariah / Asuransi', 'Teknik Komputer & Jaringan', 'Farmasi Klinis'],
      kuliah: ['Psikologi Pendidikan / BK', 'Pendidikan Teknologi Informasi', 'Kesehatan Masyarakat'],
      karir: ['Edu-Tech Specialist / Instruktur IT', 'Bioinformatics Researcher', 'Konsultan Teknologi & Pelatihan']
    },
    AI: {
      smk: ['Animasi & Produksi Film', 'Desain Komunikasi Visual (DKV)', 'Rekayasa Perangkat Lunak'],
      kuliah: ['Desain Komunikasi Visual (DKV)', 'Film & Televisi Multimedia', 'Teknologi Game'],
      karir: ['Art Director & Creative Producer', 'UI/UX Visual Designer', 'Motion Graphic Designer / Visual Effects (VFX)']
    },
    AS: {
      smk: ['Tata Busana / Fashion Design', 'Kriya Kreatif Batik & Keramik', 'Desain Komunikasi Visual'],
      kuliah: ['Pendidikan Seni Rupa', 'Hubungan Masyarakat (Public Relations)', 'Desain Interior'],
      karir: ['Content Creator & Community Specialist', 'Pengajar Seni & Desain', 'Brand Identity Designer']
    },
    AE: {
      smk: ['Produksi & Siaran Program Televisi (Broadcasting)', 'Desain Komunikasi Visual', 'Bisnis Digital & Marketing'],
      kuliah: ['Ilmu Komunikasi Kreatif', 'Periklanan (Advertising)', 'Manajemen Bisnis Kreatif'],
      karir: ['Creative Director / Copywriter', 'Digital Marketing Strategist', 'Social Media Campaign Manager']
    },
    SI: {
      smk: ['Keperawatan / Kesehatan', 'Layanan Komputer & Jaringan', 'Agribisnis Pengolahan Hasil Pertanian'],
      kuliah: ['Bimbingan & Konseling (BK)', 'Psikologi', 'Pendidikan Guru Kejuruan'],
      karir: ['Guru BK / Konselor Sekolah', 'Learning & Talent Development Specialist', 'Konsultan Karir Remaja']
    },
    SE: {
      smk: ['Manajemen Perkantoran & Layanan Bisnis (MPLB)', 'Pemasaran & Bisnis Digital', 'Perhotelan & Pariwisata'],
      kuliah: ['Manajemen Sumber Daya Manusia (HR)', 'Ilmu Komunikasi / Public Relations', 'Manajemen Bisnis Internasional'],
      karir: ['Human Resource Generalist / Talent Acquisition', 'Event Coordinator & Media Relations', 'Public Relations Manager']
    },
    SC: {
      smk: ['Manajemen Perkantoran', 'Layanan Perbankan', 'Akuntansi Keuangan Lembaga'],
      kuliah: ['Administrasi Pendidikan', 'Ilmu Perpustakaan & Informasi', 'Administrasi Publik'],
      karir: ['Customer Relationship Officer', 'Koordinator Layanan Administrasi Sekolah', 'Staff Layanan Terpadu']
    },
    ES: {
      smk: ['Bisnis Digital', 'Manajemen Pemasaran', 'Usaha Layanan Wisata'],
      kuliah: ['Manajemen Bisnis', 'Ilmu Komunikasi', 'Marketing Management'],
      karir: ['Business Development Manager', 'Sales & Account Executive', 'Wirausahawan Mandiri / Startup Founder']
    },
    EC: {
      smk: ['Akuntansi & Keuangan Lembaga (AKL)', 'Manajemen Logistik', 'Bisnis Ritel'],
      kuliah: ['Manajemen Keuangan / Perbankan', 'Manajemen Logistik & Rantai Pasok', 'Hukum Bisnis'],
      karir: ['Financial Advisor / Banker', 'Manajer Operasional Ritel', 'Supply Chain Analyst']
    },
    EI: {
      smk: ['Bisnis Digital', 'Rekayasa Perangkat Lunak', 'Teknik Jaringan Komputer'],
      kuliah: ['Sistem Informasi Manajemen', 'Technopreneurship', 'Manajemen Proyek TI'],
      karir: ['Product Manager (Tech Startup)', 'Technology Consultant', 'Business Intelligence Analyst']
    },
    CE: {
      smk: ['Akuntansi & Keuangan Lembaga (AKL)', 'Manajemen Perkantoran (MPLB)', 'Manajemen Logistik'],
      kuliah: ['Akuntansi Terapan', 'Manajemen Administrasi Bisnis', 'Perpajakan'],
      karir: ['Auditor Keuangan / Tax Consultant', 'Office Manager & Operations Lead', 'Logistics Inventory Controller']
    },
    CI: {
      smk: ['Akuntansi & Lembaga Keuangan', 'Rekayasa Perangkat Lunak', 'Teknik Jaringan'],
      kuliah: ['Sistem Informasi Akuntansi', 'Statistika Terapan', 'Ilmu Aktuaria'],
      karir: ['Data Entry & Database Administrator', 'Akuntan Forensik / Risk Analyst', 'Compliance Officer']
    },
    CR: {
      smk: ['Teknik Komputer & Jaringan', 'Manajemen Logistik', 'Teknik Pengelasan / Fabrikasi'],
      kuliah: ['Teknologi Rekayasa Jaringan', 'Teknik Industri', 'Manajemen Transportasi'],
      karir: ['Quality Assurance Inspector', 'Spesialis Inventaris & Gudang Modern', 'Operator Sistem Kontrol & SCADA']
    }
  };

  // Fallback jika kombinasi belum terdaftar
  const defaultRes = database[pair] || {
    smk: ['Rekayasa Perangkat Lunak (RPL)', 'Teknik Komputer & Jaringan', 'Bisnis Digital & Kreatif'],
    kuliah: ['Teknik Informatika', 'Manajemen Bisnis', 'Sistem Informasi'],
    karir: ['Tenaga Ahli Muda Profesional', 'Konsultan Teknologi', 'Wirausahawan Mandiri']
  };

  return defaultRes;
}

module.exports = {
  RIASEC_QUESTIONS,
  RIASEC_PROFILES,
  hitungHasilRIASEC
};
