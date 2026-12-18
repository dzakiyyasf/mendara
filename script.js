// ==========================================================================
// MENDARA - High-Fidelity Circular Leather Care & DPP Controller (v4.1)
// 3 POV Terpisah: Frontstage (Pemilik Tas), Backstage (Admin), Backstage (Artisan)
// Terintegrasi Penuh: Registrasi Hangtag/QR & Sinkronisasi Progres Lintas Peran
// Sesuai AGENTS.md & GULUNGAN-MISI.md: Mempertahankan catat() & unduhCSV()
// ==========================================================================

const KUNCI_SIMPAN = 'vibe-coding-log-mendara';
const KUNCI_PROFIL = 'mendara-owner-profile';

const protoToolbar = document.getElementById('proto-toolbar');
const btnResearchBubble = document.getElementById('btn-research-bubble');
const btnCloseToolbar = document.getElementById('btn-close-toolbar');
const workspace = document.getElementById('wireframe-workspace');
const deviceViewport = document.getElementById('device-viewport');
const screenSelect = document.getElementById('proto-screen-select');
const tabFrontstage = document.getElementById('tab-frontstage');
const tabBackstageAdmin = document.getElementById('tab-backstage-admin');
const tabBackstageArtisan = document.getElementById('tab-backstage-artisan');
const btnDesktop = document.getElementById('btn-device-desktop');
const btnMobile = document.getElementById('btn-device-mobile');
const backstageNote = document.getElementById('backstage-desktop-note');
const btnToggleEditable = document.getElementById('btn-toggle-editable');
const btnToggleLog = document.getElementById('btn-toggle-log');
const btnCloseLog = document.getElementById('btn-close-log');
const panelLogDrawer = document.getElementById('panel-riset-drawer');
const isiLog = document.getElementById('isi-log');
const inputPeserta = document.getElementById('kode-peserta');

const modalBackdrop = document.getElementById('hf-modal-backdrop');
const modalTitle = document.getElementById('hf-modal-title');
const modalBody = document.getElementById('hf-modal-body');
const modalFooter = document.getElementById('hf-modal-footer');
const modalCloseBtn = document.getElementById('hf-modal-close');
const toastEl = document.getElementById('hf-toast');

let waktuMulai = performance.now();
let log = muatLog();
let currentScreenId = 'screen-1';
let currentDevice = 'desktop';
let isLiveEditActive = false;

const PROFIL_DEFAULT = {
  namaLengkap: 'Rania Putri',
  email: 'rania.putri@example.com',
  telepon: '+62 812-3456-7890',
  kota: 'Surabaya, Indonesia',
  alamat: 'Jl. Dharmahusada Indah No. 18, Mulyorejo, Surabaya 60115',
  notifCare: true,
  notifRepair: true
};

function buatInisial(nama) {
  const kata = String(nama || '').trim().split(/\s+/).filter(Boolean);
  if (kata.length === 0) return 'RP';
  if (kata.length === 1) return kata[0].slice(0, 2).toUpperCase();
  return (kata[0][0] + kata[kata.length - 1][0]).toUpperCase();
}

function buatNamaSingkat(nama) {
  const kata = String(nama || '').trim().split(/\s+/).filter(Boolean);
  if (kata.length === 0) return 'Rania P.';
  if (kata.length === 1) return kata[0];
  return `${kata[0]} ${kata[kata.length - 1][0].toUpperCase()}.`;
}

function muatProfil() {
  try {
    const tersimpan = JSON.parse(localStorage.getItem(KUNCI_PROFIL));
    if (tersimpan && typeof tersimpan === 'object') {
      return { ...PROFIL_DEFAULT, ...tersimpan };
    }
  } catch (e) {
    // Abaikan jika penyimpanan lokal dibatasi
  }
  return { ...PROFIL_DEFAULT };
}

function simpanProfilKeBrowser() {
  try {
    localStorage.setItem(KUNCI_PROFIL, JSON.stringify(profilPemilik));
  } catch (e) {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

let profilPemilik = muatProfil();
let ownerShortName = buatNamaSingkat(profilPemilik.namaLengkap);

// ==========================================================================
// 1. DATA BERSAMA (SINGLE SOURCE OF TRUTH LINTAS 3 POV)
// ==========================================================================

// Produk terdaftar milik pengguna & sistem (data rekaan)
const produkKatalog = [
  {
    id: 'CR-001',
    regCode: 'MND-REG-2501',
    nama: 'Classic Leather Tote Bag',
    kategori: 'Tote Bag',
    deskripsi: 'Tas tote berstruktur lembut dari kulit sapi full-grain samak nabati dengan ruang lapang untuk aktivitas kerja harian.',
    material: 'Full-Grain Vegetable-Tanned Cowhide',
    warna: 'Cognac Brown',
    swatch: '#8B4F28',
    asal: 'Garut & Bandung, Indonesia',
    tanggalProduksi: 'Jan 2025',
    careRingkas: 'Store in breathable cotton dustbag, condition every 3 months.',
    careDetail: 'Gunakan beeswax leather balm alami setiap 3 bulan sekali untuk menjaga kelembapan serat kulit dan kilau patina alami.',
    dppToken: '#DPP-MND-8829-ID',
    tannery: 'Garut Eco Leather Batch #2409 (Vegetable Tanned)',
    pemilik: 'Rania P.',
    status: 'In Repair',
    foto: './gambar/classic-tote-bag.jpg'
  },
  {
    id: 'CR-002',
    regCode: 'MND-REG-2502',
    nama: 'Structured Shoulder Bag',
    kategori: 'Shoulder Bag',
    deskripsi: 'Tas bahu beranyam rapi dari kulit anak sapi halus dengan tali rantai aksen emas muda yang elegan.',
    material: 'Smooth Woven Calfskin Leather',
    warna: 'Burnt Caramel Brown',
    swatch: '#9B562B',
    asal: 'Yogyakarta, Indonesia',
    tanggalProduksi: 'Mar 2025',
    careRingkas: 'Wipe gently with dry microfiber cloth after use.',
    careDetail: 'Bersihkan sela anyaman kulit dengan kuas bulu halus secara berkala dan hindari menggantung tas dengan tali rantai terlalu lama.',
    dppToken: '#DPP-MND-8834-ID',
    tannery: 'Jogja Heritage Tannery Batch #2502',
    pemilik: 'Nadia P.',
    status: 'Active',
    foto: './gambar/structured-shoulder-bag.jpg'
  },
  {
    id: 'CR-003',
    regCode: 'MND-REG-2503',
    nama: 'Minimalist Crossbody Bag',
    kategori: 'Crossbody Bag',
    deskripsi: 'Tas selempang ringkas bertekstur pebbled grain dengan penutup flap magnetik dan tali bahu yang dapat disesuaikan.',
    material: 'Pebbled Grain Cowhide Leather',
    warna: 'Warm Taupe',
    swatch: '#9C8D7E',
    asal: 'Bandung, Indonesia',
    tanggalProduksi: 'Feb 2025',
    careRingkas: 'Keep away from prolonged rain and direct sunlight.',
    careDetail: 'Gunakan pelindung anti-air ringan khusus kulit pebbled dan simpan dalam posisi berdiri dengan kertas pengisi.',
    dppToken: '#DPP-MND-8841-ID',
    tannery: 'Cibaduyut Craft Tannery Batch #2501',
    pemilik: 'Rania P.',
    status: 'Active',
    foto: './gambar/minimalist-crossbody-bag.jpg'
  },
  {
    id: 'CR-004',
    regCode: 'MND-REG-2404',
    nama: 'Leather Satchel Bag',
    kategori: 'Satchel Bag',
    deskripsi: 'Satchel klasik berbahan pull-up saddle leather dengan pengunci kuningan antik dan pegangan atas yang kokoh.',
    material: 'Pull-Up Saddle Leather',
    warna: 'Chestnut Tan',
    swatch: '#8A4E27',
    asal: 'Sidoarjo, Indonesia',
    tanggalProduksi: 'Dec 2024',
    careRingkas: 'Buff light surface marks softly with clean fingertip or cloth.',
    careDetail: 'Kulit pull-up akan membentuk karakter alami; gosok perlahan goresan halus dengan kain katun bersih atau balsam kulit netral.',
    dppToken: '#DPP-MND-8792-ID',
    tannery: 'Tanggulangin Artisan Guild #2411',
    pemilik: 'Jessica K.',
    status: 'In Repair',
    foto: './gambar/leather-satchel-bag.jpg'
  },
  {
    id: 'CR-005',
    regCode: 'MND-REG-2505',
    nama: 'Everyday Hobo Bag',
    kategori: 'Hobo Bag',
    deskripsi: 'Siluet bulan sabit santai dari kulit nappa lembut yang ringan di bahu untuk penggunaan sehari-hari.',
    material: 'Supple Nappa Leather',
    warna: 'Sand Beige',
    swatch: '#C5B39B',
    asal: 'Surabaya, Indonesia',
    tanggalProduksi: 'Apr 2025',
    careRingkas: 'Avoid ink or denim color transfer on light beige nappa.',
    careDetail: 'Kulit nappa berwarna terang sensitif terhadap transfer warna; bersihkan segera dengan leather cream lembut bila terkena noda.',
    dppToken: '#DPP-MND-8860-ID',
    tannery: 'East Java Fine Leather #2503',
    pemilik: 'Rania P.',
    status: 'Active',
    foto: './gambar/everyday-hobo-bag.jpg'
  },
  {
    id: 'CR-006',
    regCode: 'MND-REG-2506',
    nama: 'Compact Leather Handbag',
    kategori: 'Handbag',
    deskripsi: 'Handbag terstruktur berdesain arsitektural dari box calfskin dengan dua pegangan gulung dan aksesoris matte.',
    material: 'Box Calfskin Leather',
    warna: 'Charcoal Black',
    swatch: '#272523',
    asal: 'Bandung, Indonesia',
    tanggalProduksi: 'May 2025',
    careRingkas: 'Store upright with handle support inside cotton dustbag.',
    careDetail: 'Lap permukaan box calfskin dengan kain flanel halus setelah pemakaian dan jaga bentuk struktur dengan paper stuffer.',
    dppToken: '#DPP-MND-8875-ID',
    tannery: 'Parahyangan Studio Tannery #2504',
    pemilik: 'Sinta W.',
    status: 'Active',
    foto: './gambar/compact-leather-handbag.jpg'
  }
];

// Produk ber-hangtag resmi yang belum diklaim pemilik (untuk Registrasi / Scan QR di Screen 3)
const hangtagSiapKlaim = [
  {
    id: 'CR-007',
    regCode: 'MND-REG-2607',
    qrPayload: 'QR-MENDARA-CR007-2607',
    nama: 'Heritage Leather Satchel Mini',
    kategori: 'Satchel Bag',
    deskripsi: 'Satchel edisi ringkas dari kulit pull-up pilihan dengan jahitan tangan dan kunci kuningan antik.',
    material: 'Pull-Up Saddle Leather',
    warna: 'Chestnut Tan',
    swatch: '#8A4E27',
    asal: 'Garut, Indonesia',
    tanggalProduksi: 'Jun 2026',
    careRingkas: 'Apply neutral leather balm every 3 months.',
    careDetail: 'Oleskan leather balm netral secara tipis dan simpan di dustbag katun setelah pemakaian.',
    dppToken: '#DPP-MND-8907-ID',
    tannery: 'Garut Eco Leather Batch #2605',
    foto: './gambar/leather-satchel-bag.jpg'
  },
  {
    id: 'CR-008',
    regCode: 'MND-REG-2608',
    qrPayload: 'QR-MENDARA-CR008-2608',
    nama: 'Atelier Soft Hobo Tote',
    kategori: 'Hobo Bag',
    deskripsi: 'Tas bahu santai berbahan nappa lentur dengan kompartemen dalam berlapiskan katun organik.',
    material: 'Supple Nappa Leather',
    warna: 'Sand Beige',
    swatch: '#C5B39B',
    asal: 'Yogyakarta, Indonesia',
    tanggalProduksi: 'Jun 2026',
    careRingkas: 'Keep dry and wipe softly with microfiber cloth.',
    careDetail: 'Jauhkan dari kelembapan tinggi dan bersihkan noda ringan segera dengan kain mikrofiber lembut.',
    dppToken: '#DPP-MND-8908-ID',
    tannery: 'Jogja Heritage Tannery Batch #2606',
    foto: './gambar/everyday-hobo-bag.jpg'
  }
];

// Tiket reparasi terintegrasi (Pemilik Tas <-> Admin <-> Artisan)
const daftarReparasi = [
  {
    id: 'RP-0012',
    sku: 'CR-001',
    produk: 'Classic Leather Tote Bag',
    pelanggan: 'Rania P.',
    layanan: 'Cleaning & Minor Repair',
    catatan: 'Permukaan kulit kusam & benang jahitan sudut tali terlepas 3 cm',
    status: 'In Progress',
    artisan: 'Studio Kriya Kulit (Pak Hendra)',
    estimasi: 'Jun 2, 2026',
    foto: './gambar/classic-tote-bag.jpg',
    riwayatProgres: [
      { waktu: 'Jun 1, 2026 • 09:15', aktor: 'Pemilik Produk (Rania P.)', status: 'Pending', catatan: 'Pengajuan perbaikan dikirim melalui Frontstage.' },
      { waktu: 'Jun 1, 2026 • 10:05', aktor: 'Admin MENDARA', status: 'In Progress', catatan: 'Tiket diverifikasi & ditugaskan ke Studio Kriya Kulit (Pak Hendra).' },
      { waktu: 'Jun 1, 2026 • 14:20', aktor: 'Artisan (Pak Hendra)', status: 'In Progress', catatan: 'Sedang mengerjakan jahitan ulang sudut tali (saddle-stitching) & conditioning.' }
    ]
  },
  {
    id: 'RP-0011',
    sku: 'CR-003',
    produk: 'Minimalist Crossbody Bag',
    pelanggan: 'Rania P.',
    layanan: 'Minor Repair',
    catatan: 'Pengencangan ring pengait tali selempang',
    status: 'Pending',
    artisan: 'Menunggu Penugasan Admin',
    estimasi: 'Jun 5, 2026',
    foto: './gambar/minimalist-crossbody-bag.jpg',
    riwayatProgres: [
      { waktu: 'Jun 2, 2026 • 08:30', aktor: 'Pemilik Produk (Rania P.)', status: 'Pending', catatan: 'Menunggu peninjauan & penugasan pengrajin oleh Admin.' }
    ]
  },
  {
    id: 'RP-0010',
    sku: 'CR-002',
    produk: 'Structured Shoulder Bag',
    pelanggan: 'Nadia P.',
    layanan: 'Cleaning',
    catatan: 'Deep cleaning dan conditioning kulit anyam',
    status: 'Completed',
    artisan: 'Studio Kriya Kulit (Ibu Ratna)',
    estimasi: 'May 28, 2026',
    foto: './gambar/structured-shoulder-bag.jpg',
    riwayatProgres: [
      { waktu: 'May 26, 2026 • 10:00', aktor: 'Pemilik Produk (Nadia P.)', status: 'Pending', catatan: 'Permintaan pembersihan kulit anyam diterima.' },
      { waktu: 'May 27, 2026 • 11:30', aktor: 'Artisan (Ibu Ratna)', status: 'Ready for Pickup', catatan: 'Pembersihan & conditioning selesai, siap dikirim.' },
      { waktu: 'May 28, 2026 • 16:00', aktor: 'Admin MENDARA', status: 'Completed', catatan: 'Produk diterima kembali & tercatat di Digital Product Passport.' }
    ]
  },
  {
    id: 'RP-0009',
    sku: 'CR-004',
    produk: 'Leather Satchel Bag',
    pelanggan: 'Jessica K.',
    layanan: 'Minor Stitching',
    catatan: 'Jahitan ulang sudut penutup depan & edge sealing',
    status: 'In Progress',
    artisan: 'Studio Kriya Kulit (Pak Hendra)',
    estimasi: 'Jun 3, 2026',
    foto: './gambar/leather-satchel-bag.jpg',
    riwayatProgres: [
      { waktu: 'Jun 1, 2026 • 11:00', aktor: 'Admin MENDARA', status: 'In Progress', catatan: 'Ditugaskan ke Studio Kriya Kulit (Pak Hendra).' }
    ]
  },
  {
    id: 'RP-0008',
    sku: 'CR-003',
    produk: 'Minimalist Crossbody Bag',
    pelanggan: 'Rania P.',
    layanan: 'Strap Buckle Tightening & Cleaning',
    catatan: 'Perawatan rutin 6 bulan & pengencangan gesper tali',
    status: 'Completed',
    artisan: 'Studio Kriya Kulit (Ibu Ratna)',
    estimasi: 'Nov 10, 2025',
    foto: './gambar/minimalist-crossbody-bag.jpg',
    riwayatProgres: [
      { waktu: 'Nov 10, 2025 • 15:10', aktor: 'Artisan (Ibu Ratna)', status: 'Completed', catatan: 'Gesper dikencangkan dan kulit dilembapkan ulang.' }
    ]
  },
  {
    id: 'RP-0007',
    sku: 'CR-004',
    produk: 'Leather Satchel Bag',
    pelanggan: 'Rania P.',
    layanan: 'Saddle Stitch Restoration',
    catatan: 'Penguatan jahitan pegangan atas',
    status: 'Completed',
    artisan: 'Studio Kriya Kulit (Pak Hendra)',
    estimasi: 'Aug 5, 2025',
    foto: './gambar/leather-satchel-bag.jpg',
    riwayatProgres: [
      { waktu: 'Aug 5, 2025 • 17:00', aktor: 'Artisan (Pak Hendra)', status: 'Completed', catatan: 'Restorasi jahitan selesai & tercatat di paspor digital.' }
    ]
  }
];

let selectedDetailProductId = 'CR-001';
let selectedRepairProductId = 'CR-001';
let selectedTrackingTicketId = 'RP-0012';
let activeArtisanFilter = 'ACTIVE';

// ==========================================================================
// 2. PENCATATAN DATA & UNDUH CSV (WAJIB SESUAI AGENTS.MD)
// ==========================================================================
function catat(kejadian, detail = '') {
  const layarAktif = document.getElementById(currentScreenId);
  const namaLayar = layarAktif ? (layarAktif.dataset.screenName || currentScreenId) : currentScreenId;

  const baris = {
    waktu: new Date().toISOString(),
    peserta: inputPeserta?.value.trim() || 'tanpa-kode',
    kondisi: `${namaLayar} (${currentDevice.toUpperCase()})`,
    kejadian: String(kejadian),
    detail: String(detail),
    ms: waktuMulai ? Math.round(performance.now() - waktuMulai) : 0,
  };
  log.push(baris);
  simpanLog();
  tambahBarisTabel(baris);
}
window.catat = catat;

function tambahBarisTabel(b) {
  if (!isiLog) return;
  const tr = document.createElement('tr');
  const durasiFormatted = b.ms > 0 ? `${(b.ms / 1000).toFixed(1)}s (${b.ms}ms)` : '0ms';

  [
    b.waktu.slice(11, 19),
    b.peserta,
    b.kondisi,
    b.kejadian,
    b.detail,
    durasiFormatted
  ].forEach((nilai) => {
    const td = document.createElement('td');
    td.textContent = nilai;
    tr.appendChild(td);
  });
  isiLog.prepend(tr);
}

function muatLog() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_SIMPAN)) || [];
  } catch (e) {
    return [];
  }
}

function simpanLog() {
  try {
    localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(log));
  } catch (e) {
    // Penyimpanan browser terbatas
  }
}

function unduhCSV() {
  const kolom = ['waktu', 'peserta', 'kondisi', 'kejadian', 'detail', 'ms'];
  const aman = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const isi = [kolom.join(',')]
    .concat(log.map((b) => kolom.map((k) => aman(b[k])).join(',')))
    .join('\n');
  const blob = new Blob([isi], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `data-mendara-hifi-${inputPeserta?.value.trim() || 'peserta'}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
window.unduhCSV = unduhCSV;

if (log.length > 0 && isiLog) {
  log.forEach((b) => tambahBarisTabel(b));
}

document.getElementById('tombol-unduh')?.addEventListener('click', unduhCSV);
document.getElementById('tombol-hapus')?.addEventListener('click', () => {
  if (!confirm('Hapus semua catatan log evaluasi riset yang tersimpan?')) return;
  log = [];
  simpanLog();
  if (isiLog) isiLog.innerHTML = '';
});

btnToggleLog?.addEventListener('click', () => {
  panelLogDrawer.classList.toggle('closed');
  if (!panelLogDrawer.classList.contains('closed')) {
    catat('buka_panel_log', 'Pengguna membuka laci data riset & CSV');
  }
});

btnCloseLog?.addEventListener('click', () => {
  panelLogDrawer.classList.add('closed');
});

// ==========================================================================
// 3. HELPERS UI: TOAST, MODAL, BADGES & SINKRONISASI STATUS
// ==========================================================================
let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

function openModal({ title, bodyHtml, footerHtml = '' }) {
  modalTitle.textContent = title;
  modalBody.innerHTML = bodyHtml;
  modalFooter.innerHTML = footerHtml;
  modalBackdrop.classList.add('open');
}

function closeModal() {
  modalBackdrop.classList.remove('open');
}

modalCloseBtn?.addEventListener('click', closeModal);
modalBackdrop?.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

function getStatusBadgeClass(status) {
  if (status === 'Active' || status === 'Completed') return 'status-active';
  if (status === 'In Repair' || status === 'In Progress') return 'status-repair';
  if (status === 'Ready for Pickup') return 'status-pickup';
  return 'status-pending';
}

function formatSekarang() {
  const now = new Date();
  const jam = String(now.getHours()).padStart(2, '0');
  const mnt = String(now.getMinutes()).padStart(2, '0');
  return `Hari ini • ${jam}:${mnt}`;
}

// Sinkronisasi status tas di katalog berdasarkan tiket aktifnya
function perbaruiStatusProdukDariTiket(sku) {
  const prod = produkKatalog.find((p) => p.id === sku);
  if (!prod) return;
  const adaTiketAktif = daftarReparasi.some((r) => r.sku === sku && r.status !== 'Completed');
  prod.status = adaTiketAktif ? 'In Repair' : 'Active';
}

// Fungsi sentral untuk memperbarui progres tiket & langsung menyinkronkan ke 3 POV
function ubahProgresTiket(ticketId, statusBaru, aktor, catatanProgres, artisanBaru = null) {
  const tiket = daftarReparasi.find((t) => t.id === ticketId);
  if (!tiket) return;

  tiket.status = statusBaru;
  if (artisanBaru) tiket.artisan = artisanBaru;
  tiket.riwayatProgres.push({
    waktu: formatSekarang(),
    aktor,
    status: statusBaru,
    catatan: catatanProgres || `Status diperbarui menjadi ${statusBaru}.`
  });

  perbaruiStatusProdukDariTiket(tiket.sku);
  selectedTrackingTicketId = tiket.id;
  sinkronkanSemuaTampilan();
}

// Re-render seluruh tampilan Frontstage, Backstage Admin, dan Backstage Artisan sekaligus
function sinkronkanSemuaTampilan() {
  renderCustomerDashboardProducts();
  renderCustomerDashboardRecentActivity();
  renderMyProducts(document.getElementById('my-products-search')?.value || '');
  renderProductDetail(selectedDetailProductId);
  renderRepairTracking();
  renderRepairHistory();
  renderProfilPemilik();
  renderAdminDashboardKPI();
  renderAdminProductsTable();
  renderAdminRepairsTable();
  renderArtisanTasks();
}

function terapkanNamaPemilikKeData(namaLamaSingkat, namaBaruSingkat) {
  produkKatalog.forEach((p) => {
    if (p.pemilik === namaLamaSingkat) {
      p.pemilik = namaBaruSingkat;
    }
  });
  daftarReparasi.forEach((r) => {
    if (r.pelanggan === namaLamaSingkat) {
      r.pelanggan = namaBaruSingkat;
    }
  });
}

function renderProfilPemilik() {
  const inisial = buatInisial(profilPemilik.namaLengkap);
  const namaDepan = (profilPemilik.namaLengkap.trim().split(/\s+/)[0]) || 'Rania';

  // Sinkronkan semua avatar pojok kanan atas
  document.querySelectorAll('.btn-owner-profile').forEach((el) => {
    el.textContent = inisial;
    el.setAttribute('title', `Profil ${profilPemilik.namaLengkap}`);
  });

  // Sinkronkan sapaan Dashboard & kepemilikan di Product Detail
  const welcomeEl = document.getElementById('dash-welcome-title');
  if (welcomeEl) welcomeEl.textContent = `Hello, ${namaDepan}!`;

  const detailOwnerEl = document.getElementById('detail-owner-status');
  if (detailOwnerEl) detailOwnerEl.textContent = `Verified Owner (${profilPemilik.namaLengkap})`;

  // Sinkronkan kartu ringkasan & statistik pada halaman Profile
  const avatarLg = document.getElementById('profile-avatar-display');
  const displayName = document.getElementById('profile-display-name');
  const displayMeta = document.getElementById('profile-display-meta');
  const statBags = document.getElementById('profile-stat-bags');
  const statRepairs = document.getElementById('profile-stat-repairs');

  if (avatarLg) avatarLg.textContent = inisial;
  if (displayName) displayName.textContent = profilPemilik.namaLengkap;
  if (displayMeta) displayMeta.textContent = `${profilPemilik.email} • ${profilPemilik.kota}`;

  const ownerBagsCount = produkKatalog.filter((p) => p.pemilik === ownerShortName).length;
  const ownerRepairsCount = daftarReparasi.filter((r) => r.pelanggan === ownerShortName).length;
  if (statBags) statBags.textContent = String(ownerBagsCount);
  if (statRepairs) statRepairs.textContent = String(ownerRepairsCount);

  // Sinkronkan isi form profil jika form tidak sedang aktif diketik
  const inputNama = document.getElementById('prof-full-name');
  const inputEmail = document.getElementById('prof-email');
  const inputPhone = document.getElementById('prof-phone');
  const inputCity = document.getElementById('prof-city');
  const inputAddress = document.getElementById('prof-address');
  const inputNotifCare = document.getElementById('prof-notif-care');
  const inputNotifRepair = document.getElementById('prof-notif-repair');

  if (inputNama && document.activeElement !== inputNama) inputNama.value = profilPemilik.namaLengkap;
  if (inputEmail && document.activeElement !== inputEmail) inputEmail.value = profilPemilik.email;
  if (inputPhone && document.activeElement !== inputPhone) inputPhone.value = profilPemilik.telepon;
  if (inputCity && document.activeElement !== inputCity) inputCity.value = profilPemilik.kota;
  if (inputAddress && document.activeElement !== inputAddress) inputAddress.value = profilPemilik.alamat;
  if (inputNotifCare) inputNotifCare.checked = Boolean(profilPemilik.notifCare);
  if (inputNotifRepair) inputNotifRepair.checked = Boolean(profilPemilik.notifRepair);
}

// ==========================================================================
// 4. RENDERING DINAMIS: FRONTSTAGE (PEMILIK TAS)
// ==========================================================================
function renderCustomerDashboardProducts() {
  const container = document.getElementById('dashboard-products-grid');
  if (!container) return;

  const ownerBags = produkKatalog.filter((p) => p.pemilik === ownerShortName);
  const displayBags = (ownerBags.length >= 3 ? ownerBags : produkKatalog).slice(0, 3);

  container.innerHTML = displayBags.map((p, idx) => `
    <div class="wf-product-card ${idx === 2 ? 'desktop-only' : ''}" data-product-id="${p.id}">
      <div class="wf-prod-img-box">
        <img src="${p.foto}" alt="${p.nama}">
      </div>
      <div class="wf-prod-info">
        <span class="product-cat-pill">${p.kategori}</span>
        <h4 class="wf-prod-title">${p.nama}</h4>
        <p class="wf-prod-sku">SKU #${p.id}</p>
        <div class="product-meta-row">
          <span class="product-color-chip"><span class="color-swatch" style="background:${p.swatch};"></span>${p.warna}</span>
          <span class="wf-badge-status ${getStatusBadgeClass(p.status)}">${p.status}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function renderCustomerDashboardRecentActivity() {
  const latest = daftarReparasi.find((r) => r.pelanggan === ownerShortName) || daftarReparasi[0];
  if (!latest) return;

  const titleEl = document.getElementById('dash-recent-title');
  const statusEl = document.getElementById('dash-recent-status');
  const imgEl = document.querySelector('#screen-2 .wf-activity-icon img');

  if (titleEl) titleEl.textContent = `Repair request #${latest.id}`;
  if (statusEl) statusEl.textContent = `${latest.status} • ${latest.produk} • ${latest.artisan}`;
  if (imgEl) {
    imgEl.src = latest.foto;
    imgEl.alt = latest.produk;
  }
}

function renderMyProducts(filterQuery = '') {
  const container = document.getElementById('my-products-grid');
  if (!container) return;

  const q = filterQuery.trim().toLowerCase();
  const filtered = produkKatalog.filter((p) => {
    if (!q) return true;
    return (
      p.nama.toLowerCase().includes(q) ||
      p.kategori.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q) ||
      p.warna.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.regCode.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="wf-form-card" style="grid-column: 1 / -1; text-align:center;">Tidak ada tas kulit yang cocok dengan kata kunci "${filterQuery}".</div>`;
    return;
  }

  container.innerHTML = filtered.map((p) => `
    <div class="wf-grid-item-card" data-product-id="${p.id}">
      <div class="wf-card-thumb">
        <img src="${p.foto}" alt="${p.nama}">
      </div>
      <div class="wf-card-meta">
        <span class="product-cat-pill">${p.kategori}</span>
        <h4 class="wf-prod-title">${p.nama}</h4>
        <p class="wf-prod-sku">${p.material}</p>
        <div class="product-meta-row">
          <span class="product-color-chip"><span class="color-swatch" style="background:${p.swatch};"></span>${p.warna}</span>
          <span class="wf-badge-status ${getStatusBadgeClass(p.status)}">${p.status}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function renderProductDetail(productId) {
  const p = produkKatalog.find((item) => item.id === productId) || produkKatalog[0];
  selectedDetailProductId = p.id;
  selectedRepairProductId = p.id;

  const mainPreview = document.getElementById('detail-main-preview');
  const mainImg = document.getElementById('detail-main-img');
  if (mainImg) {
    mainImg.src = p.foto;
    mainImg.alt = p.nama;
  }
  if (mainPreview) {
    mainPreview.classList.remove('zoom-detail', 'zoom-handle');
  }
  document.querySelectorAll('.detail-thumb-img').forEach((img) => {
    img.src = p.foto;
    img.alt = p.nama;
  });
  document.querySelectorAll('.wf-thumb-box').forEach((box, idx) => {
    box.classList.toggle('active', idx === 0);
  });

  document.getElementById('detail-category').textContent = p.kategori;
  document.getElementById('detail-title').textContent = p.nama;
  document.getElementById('detail-sku').textContent = `SKU #${p.id} • Reg: ${p.regCode}`;
  document.getElementById('detail-desc').textContent = p.deskripsi;
  document.getElementById('detail-material').textContent = p.material;
  document.getElementById('detail-color').textContent = p.warna;
  document.getElementById('detail-origin').textContent = p.asal;
  document.getElementById('detail-date').textContent = p.tanggalProduksi;
  document.getElementById('detail-care').textContent = p.careRingkas;
  document.getElementById('detail-care-long').textContent = p.careDetail;
  document.getElementById('detail-dpp-token').textContent = p.dppToken;
  document.getElementById('detail-tannery').textContent = p.tannery;

  updateRepairSelectedProductUI(p);
}

function updateRepairSelectedProductUI(p) {
  const img = document.getElementById('repair-selected-img');
  const title = document.getElementById('repair-selected-title');
  const sku = document.getElementById('repair-selected-sku');
  if (img) {
    img.src = p.foto;
    img.alt = p.nama;
  }
  if (title) title.textContent = p.nama;
  if (sku) sku.textContent = `SKU #${p.id} • ${p.material} (${p.warna})`;
}

// Layar 7: Repair Tracking Dinamis (sinkron dengan update Admin & Artisan)
function renderRepairTracking() {
  const selectEl = document.getElementById('tracking-ticket-select');
  const desktopStepper = document.getElementById('tracking-stepper-desktop');
  const mobileTimeline = document.getElementById('tracking-timeline-mobile');

  if (!selectEl) return;

  selectEl.innerHTML = daftarReparasi.map((r) => `
    <option value="${r.id}" ${r.id === selectedTrackingTicketId ? 'selected' : ''}>
      #${r.id} — ${r.produk} (${r.status})
    </option>
  `).join('');

  const tiket = daftarReparasi.find((r) => r.id === selectedTrackingTicketId) || daftarReparasi[0];
  if (!tiket) return;

  const tahapList = [
    { key: 'Pending', label: 'Request Received', date: tiket.riwayatProgres[0]?.waktu || 'Tercatat' },
    { key: 'In Progress', label: 'In Progress', date: 'Studio Workbench' },
    { key: 'Ready for Pickup', label: 'Ready for Pickup', date: 'Quality Checked' },
    { key: 'Completed', label: 'Completed', date: tiket.estimasi }
  ];
  const currentIdx = Math.max(0, tahapList.findIndex((t) => t.key === tiket.status));

  if (desktopStepper) {
    desktopStepper.innerHTML = tahapList.map((stage, i) => {
      const stateClass = i < currentIdx ? 'done' : i === currentIdx ? (tiket.status === 'Completed' ? 'done' : 'current') : '';
      const barDone = i < currentIdx ? 'done' : '';
      const dateHtml = i <= currentIdx ? `<span class="wf-track-date">${stage.date}</span>` : '';
      const barHtml = i < tahapList.length - 1 ? `<div class="wf-track-bar ${barDone}"></div>` : '';
      return `
        <div class="wf-track-step ${stateClass}">
          <div class="wf-track-dot"></div>
          <span class="wf-track-title">${stage.label}</span>
          ${dateHtml}
        </div>
        ${barHtml}
      `;
    }).join('');
  }

  if (mobileTimeline) {
    mobileTimeline.innerHTML = tahapList.map((stage, i) => {
      const stateClass = i < currentIdx ? 'done' : i === currentIdx ? (tiket.status === 'Completed' ? 'done' : 'current') : '';
      return `
        <div class="wf-vtrack-item ${stateClass}">
          <div class="wf-vtrack-bullet"></div>
          <div class="wf-vtrack-info">
            <strong>${stage.label}</strong>
            ${i <= currentIdx ? `<small>${stage.date}</small>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('tracking-request-title').textContent = `Repair Request #${tiket.id} • ${tiket.produk}`;
  document.getElementById('tracking-request-eta').textContent = `Penanganan: ${tiket.artisan} • Estimasi: ${tiket.estimasi}`;
  const badge = document.getElementById('tracking-status-badge');
  if (badge) {
    badge.className = `wf-badge-status ${getStatusBadgeClass(tiket.status)}`;
    badge.textContent = tiket.status;
  }

  document.getElementById('tracking-service-detail').textContent = `${tiket.layanan} — ${tiket.catatan}`;

  const logsContainer = document.getElementById('tracking-progress-logs');
  if (logsContainer) {
    logsContainer.innerHTML = `<strong style="font-size:12px; color:var(--leather-dark);">Log Pembaruan Terintegrasi (Pemilik &bull; Admin &bull; Artisan):</strong>` +
      tiket.riwayatProgres.slice().reverse().map((item) => `
        <div class="tracking-log-entry">
          <div>
            <strong>${item.aktor}</strong> &rarr; <span>${item.catatan}</span>
          </div>
          <span style="white-space:nowrap; color:#756C63;">${item.waktu}</span>
        </div>
      `).join('');
  }
}

// Layar 8: Repair History Dinamis (semua tiket Completed muncul otomatis di sini)
function renderRepairHistory() {
  const list = document.getElementById('repair-history-list');
  if (!list) return;

  const completedList = daftarReparasi.filter((r) => r.status === 'Completed');
  if (completedList.length === 0) {
    list.innerHTML = `<div class="wf-form-card">Belum ada riwayat perbaikan yang selesai.</div>`;
    return;
  }

  list.innerHTML = completedList.map((r) => `
    <div class="wf-history-card">
      <div class="wf-history-thumb">
        <img src="${r.foto}" alt="${r.produk}">
      </div>
      <div class="wf-history-meta">
        <h4 class="wf-history-item-title">Repair #${r.id} &middot; ${r.produk}</h4>
        <span class="wf-history-date">Completed &bull; ${r.estimasi} &bull; ${r.layanan} (${r.artisan})</span>
      </div>
      <button type="button" class="wf-btn wf-btn-outline wf-btn-sm btn-history-detail" data-history-id="${r.id}">View Details &rarr;</button>
    </div>
  `).join('');
}

// ==========================================================================
// 5. RENDERING DINAMIS: BACKSTAGE ADMIN (9, 10, 11) & BACKSTAGE ARTISAN (12)
// ==========================================================================
function renderAdminDashboardKPI() {
  const periodVal = document.getElementById('admin-period-select')?.value || '30d';
  const baseMap = {
    '30d': { products: 1244, users: 844, repairs: 314 },
    '90d': { products: 1414, users: 959, repairs: 484 },
    'ytd': { products: 1884, users: 1174, repairs: 734 }
  };
  const base = baseMap[periodVal] || baseMap['30d'];
  const elProd = document.getElementById('kpi-products');
  const elUser = document.getElementById('kpi-users');
  const elRep = document.getElementById('kpi-repairs');

  if (elProd) elProd.textContent = (base.products + produkKatalog.length).toLocaleString('en-US');
  if (elUser) elUser.textContent = (base.users + 6).toLocaleString('en-US');
  if (elRep) elRep.textContent = (base.repairs + daftarReparasi.length).toLocaleString('en-US');
}

function renderAdminProductsTable() {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;

  const keyword = (document.getElementById('filter-product-input')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('filter-product-status')?.value || 'ALL';

  const rows = produkKatalog.filter((p) => {
    const matchText =
      p.nama.toLowerCase().includes(keyword) ||
      p.id.toLowerCase().includes(keyword) ||
      p.regCode.toLowerCase().includes(keyword) ||
      p.pemilik.toLowerCase().includes(keyword) ||
      p.warna.toLowerCase().includes(keyword);
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchText && matchStatus;
  });

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#756C63;">Tidak ada produk yang sesuai filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((p) => `
    <tr>
      <td>
        <div class="wf-tbl-prod">
          <div class="wf-tbl-thumb"><img src="${p.foto}" alt="${p.nama}"></div>
          <div>
            <strong>${p.nama}</strong>
            <div style="font-size:11.5px; color:#756C63;">${p.material} &bull; Reg: <code>${p.regCode}</code></div>
          </div>
        </div>
      </td>
      <td><code>${p.id}</code></td>
      <td>${p.pemilik}</td>
      <td><span class="wf-badge-status ${getStatusBadgeClass(p.status)}">${p.status}</span></td>
      <td class="wf-text-right">
        <button type="button" class="wf-tbl-action-btn btn-admin-prod-action" data-id="${p.id}" title="Kelola produk">&bull;&bull;&bull;</button>
      </td>
    </tr>
  `).join('');
}

function renderAdminRepairsTable() {
  const tbody = document.getElementById('admin-repairs-tbody');
  if (!tbody) return;

  const statusFilter = document.getElementById('filter-repair-status')?.value || 'ALL';
  const rows = daftarReparasi.filter((r) => statusFilter === 'ALL' || r.status === statusFilter);

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#756C63;">Tidak ada permintaan reparasi pada status ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((r) => `
    <tr>
      <td><code>${r.id}</code></td>
      <td>
        <div class="wf-tbl-prod">
          <div class="wf-tbl-thumb"><img src="${r.foto}" alt="${r.produk}"></div>
          <div>
            <strong>${r.produk}</strong>
            <div style="font-size:11px; color:#756C63;">${r.artisan}</div>
          </div>
        </div>
      </td>
      <td>${r.pelanggan}</td>
      <td>${r.layanan}</td>
      <td><span class="wf-badge-status ${getStatusBadgeClass(r.status)}">${r.status}</span></td>
      <td class="wf-text-right">
        <button type="button" class="wf-tbl-action-btn btn-admin-repair-action" data-id="${r.id}" title="Tugaskan / Ubah progres">&bull;&bull;&bull;</button>
      </td>
    </tr>
  `).join('');
}

// Layar 12: Backstage Artisan Dashboard (Terpisah penuh dari Admin)
function renderArtisanTasks() {
  const list = document.getElementById('artisan-tasks-list');
  if (!list) return;

  const activeJobs = daftarReparasi.filter((r) => r.status !== 'Completed');
  const inProgressCount = daftarReparasi.filter((r) => r.status === 'In Progress').length;
  const completedCount = 9 + daftarReparasi.filter((r) => r.status === 'Completed').length;

  const assignedEl = document.getElementById('artisan-assigned-count');
  const progressEl = document.getElementById('artisan-progress-count');
  const completedEl = document.getElementById('artisan-completed-count');
  if (assignedEl) assignedEl.textContent = String(activeJobs.length);
  if (progressEl) progressEl.textContent = String(inProgressCount);
  if (completedEl) completedEl.textContent = String(completedCount);

  const filtered = daftarReparasi.filter((r) => {
    if (activeArtisanFilter === 'ACTIVE') return r.status !== 'Completed';
    if (activeArtisanFilter === 'ALL') return true;
    return r.status === activeArtisanFilter;
  });

  if (filtered.length === 0) {
    list.innerHTML = `<div class="wf-form-card">Tidak ada pekerjaan pada kategori filter ini.</div>`;
    return;
  }

  list.innerHTML = filtered.map((r) => {
    let aksiBtnHtml = '';
    if (r.status === 'Pending') {
      aksiBtnHtml = `<button type="button" class="wf-btn wf-btn-primary wf-btn-sm btn-artisan-step" data-id="${r.id}" data-next="In Progress">Mulai Kerjakan &rarr;</button>`;
    } else if (r.status === 'In Progress') {
      aksiBtnHtml = `<button type="button" class="wf-btn wf-btn-primary wf-btn-sm btn-artisan-step" data-id="${r.id}" data-next="Ready for Pickup">Selesai &rarr; Ready for Pickup</button>`;
    } else if (r.status === 'Ready for Pickup') {
      aksiBtnHtml = `<button type="button" class="wf-btn wf-btn-primary wf-btn-sm btn-artisan-step" data-id="${r.id}" data-next="Completed">Serahkan &amp; Complete</button>`;
    }

    return `
      <div class="wf-task-workbench-card">
        <div class="wf-task-thumb">
          <img src="${r.foto}" alt="${r.produk}">
        </div>
        <div class="wf-task-info">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
            <h4 class="wf-task-name" style="margin:0;">Repair Request #${r.id} &middot; ${r.produk}</h4>
            <span class="wf-badge-status ${getStatusBadgeClass(r.status)}">${r.status}</span>
          </div>
          <p class="wf-task-desc">${r.layanan} &bull; Pemilik: ${r.pelanggan} &bull; Catatan: ${r.catatan}</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${aksiBtnHtml}
          <button type="button" class="wf-btn wf-btn-outline wf-btn-sm btn-artisan-inspect" data-id="${r.id}">Update Catatan</button>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================================================
// 6. NAVIGASI LAYAR & PEMISAHAN 3 POV (FRONTSTAGE, ADMIN, ARTISAN)
// ==========================================================================
function aturOpsiLayarUntukPOV(pov) {
  const ogFront = document.getElementById('optgroup-frontstage');
  const ogAdmin = document.getElementById('optgroup-backstage-admin');
  const ogArtisan = document.getElementById('optgroup-backstage-artisan');

  if (ogFront) ogFront.hidden = pov !== 'frontstage';
  if (ogAdmin) ogAdmin.hidden = pov !== 'admin';
  if (ogArtisan) ogArtisan.hidden = pov !== 'artisan';
}

function bukaLayar(screenId) {
  const targetScreen = document.getElementById(screenId);
  if (!targetScreen) return;

  document.querySelectorAll('.wireframe-screen').forEach((s) => s.classList.remove('active'));
  targetScreen.classList.add('active');
  currentScreenId = screenId;

  const screenNum = parseInt(screenId.replace('screen-', ''), 10);

  tabFrontstage?.classList.remove('active');
  tabBackstageAdmin?.classList.remove('active');
  tabBackstageArtisan?.classList.remove('active');
  tabFrontstage?.setAttribute('aria-selected', 'false');
  tabBackstageAdmin?.setAttribute('aria-selected', 'false');
  tabBackstageArtisan?.setAttribute('aria-selected', 'false');

  if (screenNum >= 9 && screenNum <= 11) {
    tabBackstageAdmin?.classList.add('active');
    tabBackstageAdmin?.setAttribute('aria-selected', 'true');
    aturOpsiLayarUntukPOV('admin');
    kunciModeDesktop(true);
  } else if (screenNum === 12) {
    tabBackstageArtisan?.classList.add('active');
    tabBackstageArtisan?.setAttribute('aria-selected', 'true');
    aturOpsiLayarUntukPOV('artisan');
    kunciModeDesktop(true);
  } else {
    tabFrontstage?.classList.add('active');
    tabFrontstage?.setAttribute('aria-selected', 'true');
    aturOpsiLayarUntukPOV('frontstage');
    kunciModeDesktop(false);
  }

  if (screenSelect) screenSelect.value = screenId;
  if (workspace) workspace.scrollTop = 0;
  if (deviceViewport) deviceViewport.scrollTop = 0;
  window.scrollTo(0, 0);

  const screenName = targetScreen.dataset.screenName || screenId;
  catat('pindah_layar', `Membuka ${screenName}`);

  if (isLiveEditActive) {
    terapkanModeEdit(true);
  }
}

screenSelect?.addEventListener('change', (e) => bukaLayar(e.target.value));
tabFrontstage?.addEventListener('click', () => bukaLayar('screen-1'));
tabBackstageAdmin?.addEventListener('click', () => bukaLayar('screen-9'));
tabBackstageArtisan?.addEventListener('click', () => bukaLayar('screen-12'));

document.addEventListener('click', (e) => {
  const productCard = e.target.closest('[data-product-id]');
  if (productCard) {
    const id = productCard.getAttribute('data-product-id');
    renderProductDetail(id);
    catat('pilih_produk', `Membuka detail produk ${id}`);
    bukaLayar('screen-4');
    return;
  }

  const brandLogo = e.target.closest('.wf-brand-logo');
  if (brandLogo && !isLiveEditActive) {
    e.preventDefault();
    bukaLayar('screen-1');
    return;
  }

  const trigger = e.target.closest('[data-goto]');
  if (trigger) {
    const target = trigger.getAttribute('data-goto');
    if (target && target.startsWith('screen-')) {
      e.preventDefault();
      bukaLayar(target);
    }
  }
});

// Aksesibilitas & tooltip untuk semua logo MENDARA agar kembali ke Landing Page
document.querySelectorAll('.wf-brand-logo').forEach((logo) => {
  logo.setAttribute('role', 'button');
  logo.setAttribute('tabindex', '0');
  logo.setAttribute('title', 'Kembali ke Landing Page MENDARA');
  logo.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !isLiveEditActive) {
      e.preventDefault();
      bukaLayar('screen-1');
    }
  });
});

// ==========================================================================
// 7. VIEWPORT SWITCHER (DESKTOP VS MOBILE)
// ==========================================================================
function setDeviceMode(mode) {
  currentDevice = mode;
  if (mode === 'mobile') {
    workspace.classList.remove('workspace-desktop');
    workspace.classList.add('workspace-mobile');
    btnDesktop.classList.remove('active');
    btnDesktop.setAttribute('aria-checked', 'false');
    btnMobile.classList.add('active');
    btnMobile.setAttribute('aria-checked', 'true');
    catat('ganti_peranti', 'Beralih ke format Mobile Web (390px)');
  } else {
    workspace.classList.remove('workspace-mobile');
    workspace.classList.add('workspace-desktop');
    btnMobile.classList.remove('active');
    btnMobile.setAttribute('aria-checked', 'false');
    btnDesktop.classList.add('active');
    btnDesktop.setAttribute('aria-checked', 'true');
    catat('ganti_peranti', 'Beralih ke format Desktop Web');
  }
}

btnDesktop?.addEventListener('click', () => setDeviceMode('desktop'));
btnMobile?.addEventListener('click', () => setDeviceMode('mobile'));

function kunciModeDesktop(isLocked) {
  if (isLocked) {
    if (currentDevice === 'mobile') {
      setDeviceMode('desktop');
    }
    btnMobile.disabled = true;
    btnDesktop.disabled = true;
    backstageNote?.classList.remove('hidden');
  } else {
    btnMobile.disabled = false;
    btnDesktop.disabled = false;
    backstageNote?.classList.add('hidden');
  }
}

// ==========================================================================
// 8. MODAL REGISTRASI HANGTAG / SCAN QR CODE (FRONTSTAGE + ADD PRODUCT)
// ==========================================================================
function klaimProdukHangtag(itemBaru, metode) {
  const sudahAda = produkKatalog.find((p) => p.regCode.toUpperCase() === itemBaru.regCode.toUpperCase());
  if (sudahAda) {
    showToast(`Produk ${sudahAda.nama} sudah terdaftar di katalog Anda.`);
    return;
  }

  produkKatalog.unshift({
    ...itemBaru,
    pemilik: ownerShortName,
    status: 'Active'
  });

  // Hapus dari daftar belum diklaim bila berasal dari hangtagSiapKlaim
  const idx = hangtagSiapKlaim.findIndex((h) => h.regCode === itemBaru.regCode);
  if (idx > -1) hangtagSiapKlaim.splice(idx, 1);

  sinkronkanSemuaTampilan();
  closeModal();
  catat('registrasi_produk_hangtag', `${metode}: ${itemBaru.nama} (${itemBaru.regCode})`);
  showToast(`Berhasil! ${itemBaru.nama} ditambahkan ke My Products.`);
}

document.querySelectorAll('.btn-claim-product-modal').forEach((btn) => {
  btn.addEventListener('click', () => {
    const contohChips = hangtagSiapKlaim.length > 0
      ? hangtagSiapKlaim.map((h) => `<button type="button" class="reg-chip-btn" data-code="${h.regCode}">${h.regCode}</button>`).join('')
      : `<span style="font-size:12px; color:#756C63;">Semua kode hangtag contoh sudah diklaim, atau terbitkan kode baru di Backstage Admin.</span>`;

    const nextQrTarget = hangtagSiapKlaim[0];

    openModal({
      title: 'Tambah Produk via Hangtag',
      bodyHtml: `
        <div class="modal-tabs" role="tablist">
          <button type="button" class="modal-tab-btn active" id="tab-reg-manual">Nomor Registrasi</button>
          <button type="button" class="modal-tab-btn" id="tab-reg-qr">Scan QR Code Hangtag</button>
        </div>

        <div id="pane-reg-manual">
          <p style="font-size:13px; color:#3A3530; margin:0 0 12px;">
            Masukkan <strong>Nomor Registrasi Produk</strong> yang tertera pada kartu <em>hangtag</em> fisik tas kulit Anda untuk mengaktifkan Digital Product Passport.
          </p>
          <div class="hf-form-field">
            <label for="input-hangtag-reg">Nomor Registrasi Hangtag</label>
            <input type="text" id="input-hangtag-reg" class="hf-input-field" placeholder="Contoh: MND-REG-2607" value="${nextQrTarget ? nextQrTarget.regCode : ''}">
          </div>
          <div style="margin-top:8px;">
            <small style="color:#756C63; display:block;">Kode hangtag siap pakai:</small>
            <div class="reg-code-chips">${contohChips}</div>
          </div>
        </div>

        <div id="pane-reg-qr" class="hidden">
          <div class="qr-scanner-box">
            <div class="qr-scan-frame">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#E3BE98" stroke-width="1.6">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
              <div class="qr-scan-line"></div>
            </div>
            <p style="font-size:12.5px; margin:0 0 12px; color:#E8DFD3;">
              Arahkan kamera ke QR Code pada hangtag tas kulit Anda (Simulasi Pindai Kamera).
            </p>
            <button type="button" class="wf-btn wf-btn-primary" id="btn-sim-scan-qr" style="background:#A8764C;">
              📷 Simulasi Scan QR Hangtag
            </button>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Batal</button>
        <button type="button" class="wf-btn wf-btn-primary" id="btn-verify-reg-code">Verifikasi &amp; Tambahkan</button>
      `
    });

    const tabManual = document.getElementById('tab-reg-manual');
    const tabQr = document.getElementById('tab-reg-qr');
    const paneManual = document.getElementById('pane-reg-manual');
    const paneQr = document.getElementById('pane-reg-qr');
    const btnVerify = document.getElementById('btn-verify-reg-code');

    tabManual?.addEventListener('click', () => {
      tabManual.classList.add('active');
      tabQr.classList.remove('active');
      paneManual.classList.remove('hidden');
      paneQr.classList.add('hidden');
      btnVerify.classList.remove('hidden');
    });

    tabQr?.addEventListener('click', () => {
      tabQr.classList.add('active');
      tabManual.classList.remove('active');
      paneQr.classList.remove('hidden');
      paneManual.classList.add('hidden');
      btnVerify.classList.add('hidden');
    });

    modalBody.querySelectorAll('.reg-chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => {
        const input = document.getElementById('input-hangtag-reg');
        if (input) input.value = chip.dataset.code;
      });
    });

    btnVerify?.addEventListener('click', () => {
      const code = document.getElementById('input-hangtag-reg')?.value.trim().toUpperCase();
      if (!code) {
        showToast('Masukkan nomor registrasi produk terlebih dahulu.');
        return;
      }
      const match = hangtagSiapKlaim.find((h) => h.regCode.toUpperCase() === code);
      if (match) {
        klaimProdukHangtag(match, 'Input Nomor Registrasi');
      } else {
        const sudahDimiliki = produkKatalog.find((p) => p.regCode.toUpperCase() === code);
        if (sudahDimiliki) {
          showToast(`Kode ${code} sudah terdaftar (${sudahDimiliki.nama}).`);
        } else {
          showToast(`Nomor registrasi "${code}" tidak ditemukan. Coba kode contoh yang tersedia.`);
        }
      }
    });

    document.getElementById('btn-sim-scan-qr')?.addEventListener('click', (e) => {
      const scanBtn = e.currentTarget;
      if (hangtagSiapKlaim.length === 0) {
        showToast('Tidak ada hangtag baru tersisa. Terbitkan produk baru via Backstage Admin terlebih dahulu.');
        return;
      }
      scanBtn.classList.add('is-loading');
      scanBtn.textContent = 'Memindai QR Hangtag...';
      setTimeout(() => {
        klaimProdukHangtag(hangtagSiapKlaim[0], 'Scan QR Hangtag');
      }, 450);
    });
  });
});

// ==========================================================================
// 9. INTERAKTIVITAS LAINNYA (TABS, CARE GUIDE, REPAIR FORM, ADMIN, ARTISAN)
// ==========================================================================

// Tabs Layar 4
document.querySelectorAll('.wf-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const targetPaneId = tab.dataset.tabTarget;
    if (!targetPaneId) return;

    tab.closest('.wf-detail-tabs').querySelectorAll('.wf-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');

    const container = tab.closest('.wf-detail-info');
    container.querySelectorAll('.wf-tab-pane').forEach((p) => p.classList.remove('active'));
    const targetPane = document.getElementById(targetPaneId);
    if (targetPane) targetPane.classList.add('active');

    catat('klik_tab_detail', `Buka tab: ${tab.textContent.trim()}`);
  });
});

// Thumbnail selector Layar 4
document.querySelectorAll('.wf-thumb-box').forEach((thumb) => {
  thumb.addEventListener('click', () => {
    thumb.closest('.wf-thumb-row').querySelectorAll('.wf-thumb-box').forEach((t) => t.classList.remove('active'));
    thumb.classList.add('active');
    const preview = document.getElementById('detail-main-preview');
    const zoomMode = thumb.dataset.zoom || 'normal';
    if (preview) {
      preview.classList.remove('zoom-detail', 'zoom-handle');
      if (zoomMode === 'detail') preview.classList.add('zoom-detail');
      if (zoomMode === 'handle') preview.classList.add('zoom-handle');
    }
    catat('klik_thumbnail_produk', `Lihat sudut pandang: ${zoomMode}`);
  });
});

// Modal View Digital Product Passport (Layar 4)
document.getElementById('card-open-dpp')?.addEventListener('click', () => {
  const p = produkKatalog.find((item) => item.id === selectedDetailProductId) || produkKatalog[0];
  const riwayatTas = daftarReparasi.filter((r) => r.sku === p.id && r.status === 'Completed');
  catat('buka_paspor_dpp', `Membuka DPP ${p.id} (${p.dppToken})`);
  openModal({
    title: 'Digital Product Passport',
    bodyHtml: `
      <div class="dpp-cert-card">
        <div class="dpp-cert-head">
          <div>
            <strong style="font-size:15px; color:var(--leather-dark);">${p.nama}</strong>
            <div style="font-size:12px; color:#756C63;">SKU #${p.id} &bull; Reg: ${p.regCode}</div>
          </div>
          <span class="dpp-token-code">${p.dppToken}</span>
        </div>
        <dl class="wf-spec-list">
          <div class="wf-spec-item"><dt>Material</dt><dd>${p.material}</dd></div>
          <div class="wf-spec-item"><dt>Color</dt><dd>${p.warna}</dd></div>
          <div class="wf-spec-item"><dt>Origin</dt><dd>${p.asal}</dd></div>
          <div class="wf-spec-item"><dt>Tannery Batch</dt><dd>${p.tannery}</dd></div>
          <div class="wf-spec-item"><dt>Production Date</dt><dd>${p.tanggalProduksi}</dd></div>
          <div class="wf-spec-item"><dt>Verified Owner</dt><dd>${p.pemilik} (${p.status})</dd></div>
          <div class="wf-spec-item"><dt>Service Records</dt><dd>${riwayatTas.length} perawatan selesai tercatat</dd></div>
        </dl>
      </div>
    `,
    footerHtml: `
      <button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Tutup</button>
      <button type="button" class="wf-btn wf-btn-primary" id="modal-dpp-repair">Ajukan Perbaikan &rarr;</button>
    `
  });

  document.getElementById('modal-dpp-repair')?.addEventListener('click', () => {
    closeModal();
    bukaLayar('screen-6');
  });
});

// Accordion Layar 5 (Care Guide)
document.querySelectorAll('.wf-accordion-header').forEach((header) => {
  header.addEventListener('click', () => {
    const item = header.closest('.wf-accordion-item');
    const isCurrentlyActive = item.classList.contains('active');
    item.classList.toggle('active');
    const icon = header.querySelector('.wf-accordion-icon');
    if (icon) icon.innerHTML = item.classList.contains('active') ? '&minus;' : '&plus;';
    catat('toggle_accordion', `${header.querySelector('span').textContent.trim()} -> ${!isCurrentlyActive ? 'Buka' : 'Tutup'}`);
  });
});

// Layar 6: Radio Highlight & Picker Produk
document.querySelectorAll('input[name="repair-service-opt"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    document.querySelectorAll('.wf-radio-card').forEach((card) => card.classList.remove('selected'));
    radio.closest('.wf-radio-card')?.classList.add('selected');
  });
});

document.getElementById('btn-change-repair-product')?.addEventListener('click', () => {
  openModal({
    title: 'Pilih Produk untuk Perbaikan',
    bodyHtml: produkKatalog.map((p) => `
      <div class="picker-bag-item" data-pick-id="${p.id}">
        <img src="${p.foto}" alt="${p.nama}">
        <div style="flex:1;">
          <strong style="font-size:13.5px; display:block;">${p.nama}</strong>
          <span style="font-size:12px; color:#756C63;">SKU #${p.id} &bull; ${p.material} (${p.warna})</span>
        </div>
        <span class="wf-btn wf-btn-outline wf-btn-sm">Pilih</span>
      </div>
    `).join(''),
    footerHtml: `<button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Batal</button>`
  });

  modalBody.querySelectorAll('.picker-bag-item').forEach((item) => {
    item.addEventListener('click', () => {
      const picked = produkKatalog.find((p) => p.id === item.dataset.pickId);
      if (picked) {
        selectedRepairProductId = picked.id;
        updateRepairSelectedProductUI(picked);
        catat('ganti_produk_reparasi', `Memilih ${picked.nama} (${picked.id})`);
        showToast(`Produk dipilih: ${picked.nama}`);
      }
      closeModal();
    });
  });
});

// Stepper Layar 6 -> Submit ke daftarReparasi (Pending -> langsung tampil di Admin & Tracking)
const step2Panel = document.getElementById('repair-step-2-panel');
const step3Panel = document.getElementById('repair-step-3-panel');
const stepNode2 = document.getElementById('step-node-2');
const stepNode3 = document.getElementById('step-node-3');
const stepLine2 = document.getElementById('step-line-2');

function setRepairStep(step) {
  if (step === 3) {
    step2Panel?.classList.add('hidden');
    step3Panel?.classList.remove('hidden');
    stepNode2?.classList.remove('active');
    stepNode2?.classList.add('done');
    stepLine2?.classList.add('active');
    stepNode3?.classList.add('active');
  } else {
    step3Panel?.classList.add('hidden');
    step2Panel?.classList.remove('hidden');
    stepNode2?.classList.remove('done');
    stepNode2?.classList.add('active');
    stepLine2?.classList.remove('active');
    stepNode3?.classList.remove('active');
  }
}

document.getElementById('btn-next-repair-step')?.addEventListener('click', () => {
  const p = produkKatalog.find((item) => item.id === selectedRepairProductId) || produkKatalog[0];
  const serviceVal = document.querySelector('input[name="repair-service-opt"]:checked')?.value || 'Cleaning';
  const noteVal = document.getElementById('repair-issue-note')?.value.trim() || 'Perawatan rutin & pemeriksaan jahitan';

  document.getElementById('confirm-bag-name').textContent = `${p.nama} (#${p.id})`;
  document.getElementById('confirm-service-name').textContent = serviceVal;
  document.getElementById('confirm-issue-note').textContent = noteVal;

  setRepairStep(3);
  catat('konfirmasi_langkah_reparasi', `${p.nama} — ${serviceVal}`);
});

document.getElementById('btn-back-repair-step')?.addEventListener('click', () => setRepairStep(2));

document.getElementById('btn-submit-repair')?.addEventListener('click', (e) => {
  const btn = e.currentTarget;
  const p = produkKatalog.find((item) => item.id === selectedRepairProductId) || produkKatalog[0];
  const serviceVal = document.querySelector('input[name="repair-service-opt"]:checked')?.value || 'Cleaning';
  const noteVal = document.getElementById('repair-issue-note')?.value.trim() || 'Perawatan rutin & inspeksi menyeluruh';

  btn.classList.add('is-loading');
  btn.textContent = 'Mengirim Pengajuan...';

  setTimeout(() => {
    const newId = `RP-00${10 + daftarReparasi.length}`;
    daftarReparasi.unshift({
      id: newId,
      sku: p.id,
      produk: p.nama,
      pelanggan: ownerShortName,
      layanan: serviceVal,
      catatan: noteVal,
      status: 'Pending',
      artisan: 'Menunggu Penugasan Admin',
      estimasi: 'Jun 6, 2026',
      foto: p.foto,
      riwayatProgres: [
        {
          waktu: formatSekarang(),
          aktor: `Pemilik Produk (${ownerShortName})`,
          status: 'Pending',
          catatan: `Pengajuan ${serviceVal} dikirim (${noteVal}).`
        }
      ]
    });

    perbaruiStatusProdukDariTiket(p.id);
    selectedTrackingTicketId = newId;
    sinkronkanSemuaTampilan();

    btn.classList.remove('is-loading');
    btn.textContent = 'Submit Repair Request →';
    if (document.getElementById('repair-issue-note')) document.getElementById('repair-issue-note').value = '';
    setRepairStep(2);

    catat('ajukan_reparasi', `Tiket ${newId}: ${p.nama} (${serviceVal})`);
    showToast(`Pengajuan #${newId} terkirim ke Admin & tercatat di Tracking.`);
    bukaLayar('screen-7');
  }, 400);
});

// Layar 7: Tracking Ticket Selector
document.getElementById('tracking-ticket-select')?.addEventListener('change', (e) => {
  selectedTrackingTicketId = e.target.value;
  renderRepairTracking();
  catat('pilih_tiket_tracking', `Melihat progres #${selectedTrackingTicketId}`);
});

// Layar 8: History Detail Modal (delegasi karena dinamis)
document.getElementById('repair-history-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-history-detail');
  if (!btn) return;
  const histId = btn.dataset.historyId;
  const r = daftarReparasi.find((item) => item.id === histId);
  if (!r) return;

  catat('lihat_riwayat_servis', `Membuka detail riwayat ${histId}`);
  openModal({
    title: `Detail Riwayat Servis #${r.id}`,
    bodyHtml: `
      <div class="dpp-cert-card">
        <p style="margin:0 0 8px;"><strong>${r.produk}</strong> (SKU #${r.sku})</p>
        <p style="margin:0 0 10px;">Status: <span class="wf-badge-status status-active">${r.status}</span></p>
        <p style="margin:0 0 8px; font-size:13px;">Layanan: <strong>${r.layanan}</strong></p>
        <p style="margin:0 0 10px; font-size:12.5px; color:#756C63;">Ditangani oleh: ${r.artisan} &bull; Selesai: ${r.estimasi}</p>
        <div class="tracking-log-list">
          ${r.riwayatProgres.map((item) => `
            <div class="tracking-log-entry">
              <div><strong>${item.aktor}</strong> &rarr; ${item.catatan}</div>
              <span style="color:#756C63;">${item.waktu}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `,
    footerHtml: `
      <button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Tutup</button>
      <button type="button" class="wf-btn wf-btn-primary" id="modal-hist-track">Buka di Tracking &rarr;</button>
    `
  });
  document.getElementById('modal-hist-track')?.addEventListener('click', () => {
    selectedTrackingTicketId = r.id;
    renderRepairTracking();
    closeModal();
    bukaLayar('screen-7');
  });
});

// Search Layar 3 & Quick Controls Frontstage
document.getElementById('my-products-search')?.addEventListener('input', (e) => {
  renderMyProducts(e.target.value);
});

document.querySelector('.dash-quick-search')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const val = e.target.value;
    const searchBox = document.getElementById('my-products-search');
    if (searchBox) searchBox.value = val;
    renderMyProducts(val);
    bukaLayar('screen-3');
  }
});

document.querySelectorAll('.btn-quick-notif').forEach((btn) => {
  btn.addEventListener('click', () => {
    const aktif = daftarReparasi.filter((r) => r.pelanggan === ownerShortName).slice(0, 2);
    openModal({
      title: 'Notifikasi Layanan',
      bodyHtml: aktif.map((r) => `
        <div class="dpp-cert-card" style="margin-bottom:10px;">
          <strong>#${r.id} &middot; ${r.produk} (${r.status})</strong>
          <div style="font-size:12.5px; color:#756C63; margin-top:4px;">${r.riwayatProgres[r.riwayatProgres.length - 1]?.catatan || r.catatan}</div>
        </div>
      `).join(''),
      footerHtml: `<button type="button" class="wf-btn wf-btn-primary" onclick="document.getElementById('hf-modal-close').click()">Mengerti</button>`
    });
  });
});

// Klik avatar profil pojok kanan atas -> buka halaman Profile yang dapat diedit
document.querySelectorAll('.btn-owner-profile').forEach((btn) => {
  btn.addEventListener('click', () => {
    renderProfilPemilik();
    bukaLayar('screen-profile');
  });
});

// Simpan perubahan halaman Profile
document.getElementById('owner-profile-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const namaBaru = document.getElementById('prof-full-name')?.value.trim();
  const emailBaru = document.getElementById('prof-email')?.value.trim();
  const teleponBaru = document.getElementById('prof-phone')?.value.trim() || '';
  const kotaBaru = document.getElementById('prof-city')?.value.trim() || '';
  const alamatBaru = document.getElementById('prof-address')?.value.trim() || '';
  const notifCare = Boolean(document.getElementById('prof-notif-care')?.checked);
  const notifRepair = Boolean(document.getElementById('prof-notif-repair')?.checked);

  if (!namaBaru || !emailBaru) {
    showToast('Nama lengkap dan email wajib diisi.');
    return;
  }

  const namaSingkatLama = ownerShortName;
  const namaSingkatBaru = buatNamaSingkat(namaBaru);

  profilPemilik = {
    namaLengkap: namaBaru,
    email: emailBaru,
    telepon: teleponBaru,
    kota: kotaBaru,
    alamat: alamatBaru,
    notifCare,
    notifRepair
  };
  ownerShortName = namaSingkatBaru;

  terapkanNamaPemilikKeData(namaSingkatLama, namaSingkatBaru);
  simpanProfilKeBrowser();
  sinkronkanSemuaTampilan();

  const statusBadge = document.getElementById('profile-saved-status');
  if (statusBadge) statusBadge.textContent = 'Perubahan tersimpan';

  catat('simpan_profil', `Pembaruan profil: ${namaBaru} (${kotaBaru})`);
  showToast('Profil berhasil diperbarui.');
});

// Reset profil ke data contoh awal
document.getElementById('btn-reset-profile')?.addEventListener('click', () => {
  const namaSingkatLama = ownerShortName;
  profilPemilik = { ...PROFIL_DEFAULT };
  ownerShortName = buatNamaSingkat(profilPemilik.namaLengkap);
  terapkanNamaPemilikKeData(namaSingkatLama, ownerShortName);
  simpanProfilKeBrowser();
  sinkronkanSemuaTampilan();

  const statusBadge = document.getElementById('profile-saved-status');
  if (statusBadge) statusBadge.textContent = 'Dikembalikan ke default';

  catat('reset_profil', 'Mengembalikan data profil ke default');
  showToast('Profil dikembalikan ke data awal.');
});

// ==========================================================================
// 9B. TOGGLE BAR KONTROL PENELITIAN (BUBBLE IKON PENSIL)
// ==========================================================================
function setPanelRisetTerbuka(terbuka) {
  if (!protoToolbar || !btnResearchBubble) return;
  if (terbuka) {
    protoToolbar.classList.remove('proto-toolbar-hidden');
    protoToolbar.setAttribute('aria-hidden', 'false');
    btnResearchBubble.classList.add('is-open');
    btnResearchBubble.setAttribute('aria-expanded', 'true');
    btnResearchBubble.setAttribute('title', 'Sembunyikan Panel Kontrol Penelitian');
    catat('toggle_panel_penelitian', 'Membuka bar kontrol penelitian');
  } else {
    protoToolbar.classList.add('proto-toolbar-hidden');
    protoToolbar.setAttribute('aria-hidden', 'true');
    btnResearchBubble.classList.remove('is-open');
    btnResearchBubble.setAttribute('aria-expanded', 'false');
    btnResearchBubble.setAttribute('title', 'Buka Panel Kontrol Penelitian');
    catat('toggle_panel_penelitian', 'Menyembunyikan bar kontrol penelitian');
  }
}

btnResearchBubble?.addEventListener('click', () => {
  const sedangTersembunyi = protoToolbar?.classList.contains('proto-toolbar-hidden');
  setPanelRisetTerbuka(Boolean(sedangTersembunyi));
});

btnCloseToolbar?.addEventListener('click', () => {
  setPanelRisetTerbuka(false);
});

// ==========================================================================
// 10. BACKSTAGE ADMIN (TERPISAH) & BACKSTAGE ARTISAN (TERPISAH)
// ==========================================================================

// Admin Layar 10: Terbitkan Produk + Kode Registrasi Hangtag baru
document.querySelector('.btn-admin-issue-product')?.addEventListener('click', () => {
  const nextCode = `MND-REG-260${hangtagSiapKlaim.length + produkKatalog.length + 1}`;
  openModal({
    title: 'Terbitkan Produk & Kode Hangtag Baru',
    bodyHtml: `
      <div class="hf-form-field">
        <label for="admin-new-reg">Kode Registrasi Hangtag</label>
        <input type="text" id="admin-new-reg" class="hf-input-field" value="${nextCode}">
      </div>
      <div class="hf-form-field">
        <label for="admin-new-name">Nama Produk Tas Kulit</label>
        <input type="text" id="admin-new-name" class="hf-input-field" value="Signature Leather Messenger">
      </div>
      <div class="hf-form-field">
        <label for="admin-new-cat">Kategori</label>
        <select id="admin-new-cat" class="hf-select-field">
          <option value="Satchel Bag">Satchel Bag</option>
          <option value="Tote Bag">Tote Bag</option>
          <option value="Crossbody Bag">Crossbody Bag</option>
          <option value="Shoulder Bag">Shoulder Bag</option>
          <option value="Handbag">Handbag</option>
        </select>
      </div>
      <div class="hf-form-field">
        <label for="admin-new-mat">Material Kulit</label>
        <input type="text" id="admin-new-mat" class="hf-input-field" value="Full-Grain Pull-Up Leather">
      </div>
      <div class="hf-form-field">
        <label for="admin-new-col">Warna Produk</label>
        <input type="text" id="admin-new-col" class="hf-input-field" value="Chestnut Tan">
      </div>
    `,
    footerHtml: `
      <button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Batal</button>
      <button type="button" class="wf-btn wf-btn-primary" id="btn-admin-save-product">Terbitkan Hangtag &amp; QR</button>
    `
  });

  document.getElementById('btn-admin-save-product')?.addEventListener('click', () => {
    const regCode = document.getElementById('admin-new-reg')?.value.trim().toUpperCase();
    const nama = document.getElementById('admin-new-name')?.value.trim();
    const kategori = document.getElementById('admin-new-cat')?.value || 'Satchel Bag';
    const material = document.getElementById('admin-new-mat')?.value.trim() || 'Genuine Leather';
    const warna = document.getElementById('admin-new-col')?.value.trim() || 'Chestnut Tan';
    if (!regCode || !nama) return;

    const newSku = `CR-00${produkKatalog.length + hangtagSiapKlaim.length + 1}`;
    hangtagSiapKlaim.unshift({
      id: newSku,
      regCode,
      qrPayload: `QR-MENDARA-${newSku}`,
      nama,
      kategori,
      deskripsi: `Produk kulit ${kategori.toLowerCase()} resmi MENDARA siap diregistrasi pemilik.`,
      material,
      warna,
      swatch: '#8A4E27',
      asal: 'Garut, Indonesia',
      tanggalProduksi: 'Jun 2026',
      careRingkas: 'Store in cotton dustbag & condition regularly.',
      careDetail: 'Rawat dengan beeswax leather balm secara berkala.',
      dppToken: `#DPP-MND-89${produkKatalog.length + 10}-ID`,
      tannery: 'Nusantara Craft Tannery #2607',
      foto: './gambar/leather-satchel-bag.jpg'
    });

    closeModal();
    catat('admin_terbitkan_hangtag', `${nama} (${regCode})`);
    showToast(`Hangtag ${regCode} diterbitkan dan siap diklaim di Frontstage.`);
  });
});

document.getElementById('admin-period-select')?.addEventListener('change', (e) => {
  renderAdminDashboardKPI();
  catat('filter_periode_admin', `Ubah rentang statistik: ${e.target.value}`);
});

document.getElementById('filter-product-input')?.addEventListener('input', renderAdminProductsTable);
document.getElementById('filter-product-status')?.addEventListener('change', renderAdminProductsTable);
document.getElementById('filter-repair-status')?.addEventListener('change', renderAdminRepairsTable);

// Backstage Artisan Filter Sidebar & Dropdown (Layar 12)
function setArtisanFilter(filterVal) {
  activeArtisanFilter = filterVal;
  const selectEl = document.getElementById('artisan-status-filter');
  if (selectEl) selectEl.value = filterVal;

  document.querySelectorAll('#artisan-sidebar-menu [data-artisan-filter]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.artisanFilter === filterVal);
  });

  const heading = document.getElementById('artisan-list-heading');
  const labelMap = {
    'ACTIVE': "Today's Tasks (Active Workbench)",
    'ALL': 'All Assigned Tasks',
    'In Progress': 'Tasks In Progress',
    'Ready for Pickup': 'Ready for Pickup',
    'Completed': 'Completed Studio Logs'
  };
  if (heading) heading.textContent = labelMap[filterVal] || "Today's Tasks";

  renderArtisanTasks();
}

document.querySelectorAll('#artisan-sidebar-menu [data-artisan-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setArtisanFilter(btn.dataset.artisanFilter);
    catat('filter_artisan_sidebar', `Artisan filter: ${btn.dataset.artisanFilter}`);
  });
});

document.getElementById('artisan-status-filter')?.addEventListener('change', (e) => {
  setArtisanFilter(e.target.value);
  catat('filter_artisan_dropdown', `Artisan filter: ${e.target.value}`);
});

document.getElementById('btn-artisan-profile')?.addEventListener('click', () => {
  openModal({
    title: 'Profil Bengkel Artisan',
    bodyHtml: `
      <div class="dpp-cert-card">
        <dl class="wf-spec-list">
          <div class="wf-spec-item"><dt>Nama Studio</dt><dd>Studio Kriya Kulit Nusantara</dd></div>
          <div class="wf-spec-item"><dt>Pengrajin</dt><dd>Pak Hendra &amp; Ibu Ratna</dd></div>
          <div class="wf-spec-item"><dt>Keahlian</dt><dd>Hand Saddle-Stitching, Conditioning &amp; Edge Sealing</dd></div>
        </dl>
      </div>
    `,
    footerHtml: `<button type="button" class="wf-btn wf-btn-primary" onclick="document.getElementById('hf-modal-close').click()">Tutup</button>`
  });
});

// Delegasi Aksi Terintegrasi: Admin (Screen 10 & 11) & Artisan (Screen 12)
document.addEventListener('click', (e) => {
  // Admin Product Action
  const prodBtn = e.target.closest('.btn-admin-prod-action');
  if (prodBtn) {
    const p = produkKatalog.find((item) => item.id === prodBtn.dataset.id);
    if (!p) return;
    openModal({
      title: `Kelola Produk #${p.id}`,
      bodyHtml: `
        <p style="margin:0 0 10px;"><strong>${p.nama}</strong> (${p.material} &bull; ${p.warna})</p>
        <p style="margin:0 0 6px; font-size:13px; color:#756C63;">Kode Registrasi Hangtag: <code>${p.regCode}</code></p>
        <p style="margin:0; font-size:13px; color:#756C63;">Pemilik saat ini: <strong>${p.pemilik}</strong> | Status: <strong>${p.status}</strong></p>
      `,
      footerHtml: `
        <button type="button" class="wf-btn wf-btn-outline" id="btn-toggle-prod-status">Ubah Status (${p.status === 'Active' ? 'In Repair' : 'Active'})</button>
        <button type="button" class="wf-btn wf-btn-primary" onclick="document.getElementById('hf-modal-close').click()">Tutup</button>
      `
    });

    document.getElementById('btn-toggle-prod-status')?.addEventListener('click', () => {
      p.status = p.status === 'Active' ? 'In Repair' : 'Active';
      sinkronkanSemuaTampilan();
      closeModal();
      showToast(`Status #${p.id} diubah menjadi ${p.status}`);
      catat('ubah_status_produk_admin', `${p.id} -> ${p.status}`);
    });
    return;
  }

  // Admin Repair Action (Sinkron ke Artisan & Owner Tracking)
  const repairBtn = e.target.closest('.btn-admin-repair-action');
  if (repairBtn) {
    const r = daftarReparasi.find((item) => item.id === repairBtn.dataset.id);
    if (!r) return;
    openModal({
      title: `Kelola Tiket #${r.id}`,
      bodyHtml: `
        <p style="margin:0 0 6px;"><strong>${r.produk}</strong> &mdash; Pemilik: ${r.pelanggan}</p>
        <p style="margin:0 0 14px; font-size:12.5px; color:#756C63;">Layanan: ${r.layanan} | Keluhan: ${r.catatan}</p>
        <div class="hf-form-field">
          <label for="modal-admin-artisan-select">Tugaskan Studio / Artisan</label>
          <select id="modal-admin-artisan-select" class="hf-select-field">
            <option value="Studio Kriya Kulit (Pak Hendra)" ${r.artisan.includes('Hendra') ? 'selected' : ''}>Studio Kriya Kulit (Pak Hendra)</option>
            <option value="Studio Kriya Kulit (Ibu Ratna)" ${r.artisan.includes('Ratna') ? 'selected' : ''}>Studio Kriya Kulit (Ibu Ratna)</option>
          </select>
        </div>
        <div class="hf-form-field">
          <label for="modal-repair-status-select">Perbarui Progres Perbaikan</label>
          <select id="modal-repair-status-select" class="hf-select-field">
            <option value="Pending" ${r.status === 'Pending' ? 'selected' : ''}>Pending (Request Received)</option>
            <option value="In Progress" ${r.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Ready for Pickup" ${r.status === 'Ready for Pickup' ? 'selected' : ''}>Ready for Pickup</option>
            <option value="Completed" ${r.status === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        <div class="hf-form-field">
          <label for="modal-admin-note">Catatan Pembaruan (Tampil di Pemilik &amp; Artisan)</label>
          <input type="text" id="modal-admin-note" class="hf-input-field" placeholder="Contoh: Tiket diterima dan dikirim ke meja pengrajin">
        </div>
      `,
      footerHtml: `
        <button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Batal</button>
        <button type="button" class="wf-btn wf-btn-primary" id="btn-save-repair-status">Simpan &amp; Sinkronkan</button>
      `
    });

    document.getElementById('btn-save-repair-status')?.addEventListener('click', () => {
      const nextStatus = document.getElementById('modal-repair-status-select')?.value;
      const artisanChoice = document.getElementById('modal-admin-artisan-select')?.value;
      const note = document.getElementById('modal-admin-note')?.value.trim() || `Status diperbarui oleh Admin (${artisanChoice}).`;
      if (nextStatus) {
        ubahProgresTiket(r.id, nextStatus, 'Admin MENDARA', note, artisanChoice);
        showToast(`Tiket #${r.id} diperbarui (${nextStatus}) & tersinkron ke Pemilik & Artisan.`);
        catat('admin_ubah_progres_reparasi', `${r.id} -> ${nextStatus} (${artisanChoice})`);
      }
      closeModal();
    });
    return;
  }

  // Artisan Quick Step Action (Sinkron ke Admin & Owner Tracking)
  const artisanStepBtn = e.target.closest('.btn-artisan-step');
  if (artisanStepBtn) {
    const id = artisanStepBtn.dataset.id;
    const nextStatus = artisanStepBtn.dataset.next;
    const noteMap = {
      'In Progress': 'Pengrajin mulai mengerjakan perbaikan & pembersihan tas.',
      'Ready for Pickup': 'Pengerjaan selesai dan lolos inspeksi kualitas, siap diambil/dikirim.',
      'Completed': 'Servis selesai sepenuhnya & riwayat dicatat ke Digital Product Passport.'
    };
    ubahProgresTiket(id, nextStatus, 'Artisan (Studio Kriya Kulit)', noteMap[nextStatus]);
    showToast(`#${id} diperbarui menjadi "${nextStatus}" & tersinkron ke Admin dan Pemilik.`);
    catat('artisan_ubah_progres', `${id} -> ${nextStatus}`);
    return;
  }

  // Artisan Custom Progress Note Modal
  const artisanInspectBtn = e.target.closest('.btn-artisan-inspect');
  if (artisanInspectBtn) {
    const r = daftarReparasi.find((item) => item.id === artisanInspectBtn.dataset.id);
    if (!r) return;
    openModal({
      title: `Update Catatan Pengerjaan #${r.id}`,
      bodyHtml: `
        <p style="margin:0 0 8px;"><strong>${r.produk}</strong> (${r.layanan})</p>
        <div class="hf-form-field">
          <label for="artisan-next-status">Tahap Pengerjaan</label>
          <select id="artisan-next-status" class="hf-select-field">
            <option value="Pending" ${r.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="In Progress" ${r.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Ready for Pickup" ${r.status === 'Ready for Pickup' ? 'selected' : ''}>Ready for Pickup</option>
            <option value="Completed" ${r.status === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        <div class="hf-form-field">
          <label for="artisan-work-note">Catatan Teknis Pengrajin</label>
          <textarea id="artisan-work-note" class="hf-textarea" rows="3" placeholder="Contoh: Benang linen waxed sudah dijahit ulang, saat ini proses conditioning beeswax..."></textarea>
        </div>
      `,
      footerHtml: `
        <button type="button" class="wf-btn wf-btn-outline" onclick="document.getElementById('hf-modal-close').click()">Batal</button>
        <button type="button" class="wf-btn wf-btn-primary" id="btn-artisan-save-note">Simpan Progres</button>
      `
    });

    document.getElementById('btn-artisan-save-note')?.addEventListener('click', () => {
      const nextStatus = document.getElementById('artisan-next-status')?.value || r.status;
      const note = document.getElementById('artisan-work-note')?.value.trim() || `Pembaruan pengerjaan dari meja pengrajin (${nextStatus}).`;
      ubahProgresTiket(r.id, nextStatus, 'Artisan (Studio Kriya Kulit)', note);
      closeModal();
      showToast(`Catatan & progres #${r.id} tersimpan untuk Admin dan Pemilik Tas.`);
      catat('artisan_catatan_progres', `${r.id} -> ${nextStatus}: ${note}`);
    });
  }
});

// ==========================================================================
// 11. FITUR EDIT TEKS LANGSUNG DI LAYAR (LIVE IN-BROWSER EDIT)
// ==========================================================================
function terapkanModeEdit(aktif) {
  const selector = 'h1, h2, h3, h4, p, span, dt, dd, td, strong, small';
  const targetElements = deviceViewport.querySelectorAll(selector);

  targetElements.forEach((el) => {
    if (aktif) {
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'false');
    } else {
      el.removeAttribute('contenteditable');
    }
  });

  if (aktif) {
    workspace.classList.add('mode-editable');
    btnToggleEditable.classList.add('active');
    btnToggleEditable.innerHTML = '<span class="icon">✅</span> Selesai Edit';
  } else {
    workspace.classList.remove('mode-editable');
    btnToggleEditable.classList.remove('active');
    btnToggleEditable.innerHTML = '<span class="icon">✏️</span> Edit Teks Layar';
  }
}

btnToggleEditable?.addEventListener('click', () => {
  isLiveEditActive = !isLiveEditActive;
  terapkanModeEdit(isLiveEditActive);
  if (isLiveEditActive) {
    catat('mode_edit_aktif', 'Pengguna mengaktifkan mode edit teks di layar');
  } else {
    catat('mode_edit_selesai', 'Pengguna menyelesaikan edit teks di layar');
  }
});

// ==========================================================================
// 12. INISIALISASI AWAL
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (ownerShortName !== 'Rania P.') {
    terapkanNamaPemilikKeData('Rania P.', ownerShortName);
  }
  sinkronkanSemuaTampilan();
  bukaLayar('screen-1');
  catat('mulai_sesi', 'Inisialisasi prototipe terintegrasi MENDARA');
});
