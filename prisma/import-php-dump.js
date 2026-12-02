require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const baseUrl = String(process.env.DATABASE_URL || '')
  .replace(/^"|"$/g, '')
  .split('?')[0];

const prisma = new PrismaClient({
  datasources: {
    db: { url: `${baseUrl}?sslmode=require` },
  },
});

const usersData = [
  {
    id: '803b9901-9b82-496d-b067-14abdfc1e3ce',
    nama: 'Owner RR',
    email: 'owner@rrkonveksi.com',
    password: 'owner123',
    role: 'owner',
    createdAt: new Date('2026-11-22T04:01:41.827Z'),
  },
  {
    id: 'af91bc6d-f8fc-4c6c-82a5-caac2feb608b',
    nama: 'Admin RR',
    email: 'admin@rrkonveksi.com',
    password: 'admin123',
    role: 'admin',
    createdAt: new Date('2026-11-22T04:01:41.816Z'),
  },
];

const pesananData = [
  { id: 1n, kode_order: 'RR-001', tanggal: new Date('2026-10-01T00:00:00.000Z'), customer: 'Aisyah', produk: 'PDH Basic', qty: 15, total: 1425000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 2n, kode_order: 'RR-002', tanggal: new Date('2026-10-02T00:00:00.000Z'), customer: 'BEM UTM', produk: 'Jaket Custom', qty: 30, total: 4950000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 3n, kode_order: 'RR-004', tanggal: new Date('2026-10-04T00:00:00.000Z'), customer: 'Dina', produk: 'Polo Shirt', qty: 12, total: 900000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 4n, kode_order: 'RR-008', tanggal: new Date('2026-10-06T00:00:00.000Z'), customer: 'HIMA Akuntansi', produk: 'Jaslab', qty: 18, total: 2610000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 5n, kode_order: 'RR-011', tanggal: new Date('2026-09-15T00:00:00.000Z'), customer: 'BEM FEB', produk: 'PDH Basic', qty: 25, total: 2375000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 6n, kode_order: 'RR-012', tanggal: new Date('2026-09-20T00:00:00.000Z'), customer: 'UTM', produk: 'Almamater', qty: 35, total: 5425000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 7n, kode_order: 'RR-013', tanggal: new Date('2026-09-28T00:00:00.000Z'), customer: 'Karawitan', produk: 'T-Shirt / Kaos', qty: 40, total: 2600000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 8n, kode_order: 'RR-014', tanggal: new Date('2026-08-10T00:00:00.000Z'), customer: 'UKM Basket', produk: 'Jaket Custom', qty: 20, total: 3300000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 9n, kode_order: 'RR-015', tanggal: new Date('2026-08-22T00:00:00.000Z'), customer: 'OSIS SMA 3', produk: 'Polo Shirt', qty: 30, total: 2250000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 10n, kode_order: 'RR-016', tanggal: new Date('2026-07-05T00:00:00.000Z'), customer: 'Pramuka', produk: 'PDH Basic', qty: 50, total: 4750000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 11n, kode_order: 'RR-017', tanggal: new Date('2026-07-18T00:00:00.000Z'), customer: 'Koperasi', produk: 'T-Shirt / Kaos', qty: 25, total: 1625000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 12n, kode_order: 'RR-018', tanggal: new Date('2026-06-12T00:00:00.000Z'), customer: 'Komunitas Motor', produk: 'Rompi', qty: 30, total: 2550000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 13n, kode_order: 'RR-050', tanggal: new Date('2025-12-15T00:00:00.000Z'), customer: 'BEM UTM', produk: 'Jaket Custom', qty: 40, total: 6600000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 14n, kode_order: 'RR-051', tanggal: new Date('2025-11-20T00:00:00.000Z'), customer: 'HIMASI', produk: 'PDH Basic', qty: 30, total: 2850000, status: 'Selesai', created_at: new Date('2026-11-30T23:01:05.000Z') },
  { id: 17n, kode_order: 'RR-052', tanggal: new Date('2026-12-01T00:00:00.000Z'), customer: 'siska tgl 2', produk: 'Rompi', qty: 12, total: 1620000, status: 'Produksi', created_at: new Date('2026-12-01T17:30:06.000Z') },
  { id: 18n, kode_order: 'RR-053', tanggal: new Date('2026-12-01T00:00:00.000Z'), customer: 'jake', produk: 'Jaket Bomber', qty: 20, total: 3300000, status: 'Menunggu DP', created_at: new Date('2026-12-01T17:36:39.000Z') },
];

const detailPesananData = [
  { id: 1n, id_pesanan: 17n, id_wa: '1234567890', dp: 123333, skema_bayar: 'dp', bahan: 'Nagata Drill', keterangan: 'apa saja', gambar: '' },
  { id: 2n, id_pesanan: 18n, id_wa: '12345678', dp: 3300000, skema_bayar: 'lunas', bahan: 'Milky Taslan', keterangan: 'percobaaan owner tambah pesanan', gambar: '' },
];

const supplierData = [
  { id: 1, nama: 'Sinar Textile', alamat: 'Jl. Diponegoro No. 25, Surabaya', kontak: '081200000001', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 2, nama: 'Makmur Jaya Textile', alamat: 'Jl. Kapasan No. 48, Surabaya', kontak: '081200000002', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 3, nama: 'CV Berkah Kain', alamat: 'Jl. Kedungdoro No. 17, Surabaya', kontak: '081200000003', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 4, nama: 'Mitra Konveksi', alamat: 'Jl. Rungkut Industri No. 12, Surabaya', kontak: '081200000004', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 5, nama: 'Sentosa Bahan Tekstil', alamat: 'Jl. Pasar Turi No. 31, Surabaya', kontak: '081200000005', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 6, nama: 'Abadi Accessories', alamat: 'Jl. Pucang Anom No. 19, Surabaya', kontak: '081200000006', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 7, nama: 'Prima Textile', alamat: 'Jl. Gembong No. 42, Surabaya', kontak: '081200000007', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 8, nama: 'Bintang Bordir Supply', alamat: 'Jl. Wonokromo No. 15, Surabaya', kontak: '081200000008', created_at: new Date('2026-12-01T15:52:11.000Z'), updated_at: new Date('2026-12-01T15:52:11.000Z') },
  { id: 9, nama: 'siska jaya', alamat: '', kontak: '1223456789', created_at: new Date('2026-12-01T09:06:54.000Z'), updated_at: new Date('2026-12-01T09:06:54.000Z') },
  { id: 10, nama: 'gatau', alamat: '', kontak: '', created_at: new Date('2026-12-01T15:18:12.000Z'), updated_at: new Date('2026-12-01T15:18:12.000Z') },
];

const transaksiData = [
  { id: 1, kode: 'EXP-ADM-001', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Pembelian Kain', nominal: '2500000.00', tanggal: new Date('2026-11-20T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: 'Pembelian American Drill sebanyak 50 meter', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 2, kode: 'EXP-ADM-002', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Pembelian Kain', nominal: '1350000.00', tanggal: new Date('2026-11-21T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: 'Pembelian Japan Drill sebanyak 30 meter', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 3, kode: 'EXP-ADM-003', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Benang', nominal: '250000.00', tanggal: new Date('2026-11-22T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: 'Pembelian benang jahit berbagai warna', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 4, kode: 'EXP-ADM-004', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Aksesori', nominal: '350000.00', tanggal: new Date('2026-11-23T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: 'Pembelian kancing dan resleting', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 5, kode: 'EXP-ADM-005', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Packaging', nominal: '175000.00', tanggal: new Date('2026-11-24T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: 'Pembelian plastik dan kemasan produk', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 6, kode: 'EXP-ADM-006', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Bordir', nominal: '450000.00', tanggal: new Date('2026-11-25T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: 'Pembayaran jasa bordir logo pesanan', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 7, kode: 'EXP-OWN-001', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL_USAHA', kategori: 'Gaji Admin', nominal: '2000000.00', tanggal: new Date('2026-11-25T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'Pembayaran gaji admin bulan November', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 8, kode: 'EXP-OWN-002', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL_USAHA', kategori: 'Listrik', nominal: '350000.00', tanggal: new Date('2026-11-26T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'Pembayaran tagihan listrik', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 9, kode: 'EXP-OWN-003', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL_USAHA', kategori: 'Internet', nominal: '250000.00', tanggal: new Date('2026-11-26T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'Pembayaran tagihan internet', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 10, kode: 'EXP-OWN-004', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL_USAHA', kategori: 'Air', nominal: '100000.00', tanggal: new Date('2026-11-27T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'Pembayaran tagihan air', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 11, kode: 'EXP-OWN-005', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL_USAHA', kategori: 'Transportasi', nominal: '200000.00', tanggal: new Date('2026-11-28T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'Biaya transportasi operasional usaha', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 12, kode: 'EXP-OWN-006', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL_USAHA', kategori: 'Sewa Tempat', nominal: '1000000.00', tanggal: new Date('2026-11-29T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'Pembayaran sewa tempat usaha', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T21:25:32.000Z') },
  { id: 13, kode: 'EXP-OWN-721935', jenis: 'PENGELUARAN', kelompok: 'OPERASIONAL', kategori: 'Gaji pegawai', nominal: '40000.00', tanggal: new Date('2026-12-01T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: 'bayar gajiiiiiiiii', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T20:25:21.000Z') },
  { id: 14, kode: 'EXP-ADM-062595', jenis: 'PENGELUARAN', kelompok: 'BAHAN_PRODUKSI', kategori: 'Packaging', nominal: '123355.00', tanggal: new Date('2026-12-01T00:00:00.000Z'), penanggungJawab: 'ADMIN', keterangan: '?????', bukti: null, pesananId: null, createdAt: new Date('2026-12-01T20:31:02.000Z') },
  { id: 15, kode: 'INC-OWN-996274', jenis: 'PEMASUKAN', kelompok: 'PESANAN', kategori: 'Pembayaran DP', nominal: '1234000.00', tanggal: new Date('2026-12-02T00:00:00.000Z'), penanggungJawab: 'OWNER', keterangan: null, bukti: null, pesananId: null, createdAt: new Date('2026-12-02T10:06:36.283Z') },
];

async function connectWithRetry(retries = 5, delayMs = 2000) {
  for (let i = 1; i <= retries; i++) {
    try {
      await prisma.$connect();
      return;
    } catch (err) {
      console.log(`Percobaan koneksi ke-${i} gagal, ulangi...`);
      if (i === retries) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function main() {
  await connectWithRetry();

  for (const u of usersData) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { nama: u.nama, password: u.password, role: u.role },
      create: u,
    });
  }

  for (const p of pesananData) {
    await prisma.pesanan.upsert({
      where: { id: p.id },
      update: p,
      create: p,
    });
  }

  for (const d of detailPesananData) {
    await prisma.detailPesanan.upsert({
      where: { id: d.id },
      update: d,
      create: d,
    });
  }

  for (const s of supplierData) {
    await prisma.supplier.upsert({
      where: { id: s.id },
      update: s,
      create: s,
    });
  }

  for (const t of transaksiData) {
    await prisma.transaksiKeuangan.upsert({
      where: { id: t.id },
      update: t,
      create: t,
    });
  }

  console.log('Impor selesai: user, pesanan, detail_pesanan, supplier, transaksi_keuangan.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());