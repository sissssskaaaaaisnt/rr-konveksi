const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Mulai seeding database...');

  // 1. Bersihkan data lama (biar aman kalau di-run ulang)
  await prisma.harga.deleteMany();
  await prisma.produk.deleteMany();
  await prisma.bahan.deleteMany();

  // 2. Bikin Data Bahan (Sesuai PDF)
  const b = {};
  const bahanList = [
    { id: 'amerikan-drill', nama: 'Amerikan Drill', deskripsi: 'Bahan kokoh & mengkilap dengan tekstur diagonal.' },
    { id: 'nagata-drill', nama: 'Nagata Drill', deskripsi: 'Bahan tebal, kuat, tidak mudah kusut, dan adem.' },
    { id: 'japan-drill', nama: 'Japan Drill', deskripsi: 'Bahan halus & kuat dari serat katun. Adem dan menyerap keringat.' },
    { id: 'ribstob', nama: 'Ribstob', deskripsi: 'Bahan ribstop dengan tekstur kotak-kotak, kuat dan tahan lama.' },
    { id: 'milky-taslan', nama: 'Milky Taslan', deskripsi: 'Bahan tipis, halus, dan tahan air.' },
    { id: 'micro-s', nama: 'Micro S', deskripsi: 'Bahan kain yang ringan dan halus untuk jaket.' },
    { id: 'catton-fleece', nama: 'Catton Fleece', deskripsi: 'Bahan tebal dan hangat dengan bagian dalam berbulu halus.' },
    { id: '30s', nama: '30S', deskripsi: 'Bahan kaos Cotton Combed 30s, adem dan lembut.' },
    { id: '24s', nama: '24S', deskripsi: 'Bahan kaos Cotton Combed 24s, sedikit lebih tebal dari 30s.' },
    { id: 'pe', nama: 'PE', deskripsi: 'Bahan Polo PE, ringan dan tidak mudah kusut.' },
    { id: 'cvc', nama: 'CVC', deskripsi: 'Bahan Polo CVC, campuran Cotton dan Polyester.' },
    { id: 'catton', nama: 'Catton', deskripsi: 'Bahan Polo Cotton murni, adem dan menyerap keringat.' },
    { id: 'milano', nama: 'Milano', deskripsi: 'Bahan jersey yang adem, lentur, dan menyerap keringat.' },
    { id: 'embosh', nama: 'Embosh', deskripsi: 'Bahan jersey premium dengan tekstur emboss.' },
  ];

  for (const bahan of bahanList) {
    const created = await prisma.bahan.create({ data: bahan });
    b[created.id] = created;
  }

  // 3. Bikin Data Produk & Harganya
  const produkList = [
    {
      id: 'pdh',
      nama: 'PDH (Pakaian Dinas Harian)',
      kategori: 'PDH',
      deskripsi: 'Seragam PDH custom untuk kebutuhan organisasi dan instansi. Free 3 Titik Bordir.',
      daftarHarga: [
        { bahanId: b['amerikan-drill'].id, harga: 120000, keterangan: 'Free 3 Titik Bordir' },
        { bahanId: b['nagata-drill'].id, harga: 130000, keterangan: 'Free 3 Titik Bordir' },
        { bahanId: b['japan-drill'].id, harga: 130000, keterangan: 'Free 3 Titik Bordir' },
        { bahanId: b['ribstob'].id, harga: 120000, keterangan: 'Free 3 Titik Bordir' },
      ]
    },
    {
      id: 'parka',
      nama: 'Jaket Parka',
      kategori: 'Jaket',
      deskripsi: 'Free 3 Titik Bordir, Furing Hyget, Resleting/Kancing, 4 Kantong, Tali Belakang/Karet.',
      daftarHarga: [
        { bahanId: b['milky-taslan'].id, harga: 165000 },
        { bahanId: b['micro-s'].id, harga: 150000 },
      ]
    },
    {
      id: 'bomber',
      nama: 'Jaket Bomber',
      kategori: 'Jaket',
      deskripsi: 'Free 3 Titik Bordir, Furing Hyget, Kancing Besi.',
      daftarHarga: [
        { bahanId: b['milky-taslan'].id, harga: 165000 },
        { bahanId: b['micro-s'].id, harga: 150000 },
      ]
    },
    {
      id: 'varsity',
      nama: 'Jaket Varsity',
      kategori: 'Jaket',
      deskripsi: 'Free 3 Titik Bordir, Kancing.',
      daftarHarga: [
        { bahanId: b['catton-fleece'].id, harga: 165000 },
      ]
    },
    {
      id: 'coach',
      nama: 'Coach Jaket',
      kategori: 'Jaket',
      deskripsi: 'Free 3 Titik Bordir, Furing Hyget, Kancing Besi.',
      daftarHarga: [
        { bahanId: b['milky-taslan'].id, harga: 165000 },
        { bahanId: b['micro-s'].id, harga: 150000 },
      ]
    },
    {
      id: 'almamater',
      nama: 'Almamater',
      kategori: 'Almamater',
      deskripsi: 'Free 3 Titik Bordir, Furing Peles, Resleting/Kancing, 2 Kantong.',
      daftarHarga: [
        { bahanId: b['amerikan-drill'].id, harga: 130000 },
        { bahanId: b['nagata-drill'].id, harga: 135000 },
      ]
    },
    {
      id: 'kaos',
      nama: 'Kaos',
      kategori: 'Kaos',
      deskripsi: 'Bisa menggunakan Sablon Plastisol atau Sablon DTF.',
      daftarHarga: [
        { bahanId: b['30s'].id, harga: 75000, keterangan: 'Sablon Plastisol' },
        { bahanId: b['24s'].id, harga: 85000, keterangan: 'Sablon Plastisol' },
        { bahanId: b['30s'].id, harga: 65000, keterangan: 'Sablon DTF' },
        { bahanId: b['24s'].id, harga: 75000, keterangan: 'Sablon DTF' },
      ]
    },
    {
      id: 'polo',
      nama: 'Polo Shirt',
      kategori: 'Polo',
      deskripsi: 'Free 3 Titik Bordir, Kancing.',
      daftarHarga: [
        { bahanId: b['pe'].id, harga: 100000 },
        { bahanId: b['cvc'].id, harga: 110000 },
        { bahanId: b['catton'].id, harga: 115000 },
      ]
    },
    {
      id: 'rompi',
      nama: 'Rompi',
      kategori: 'Rompi',
      deskripsi: 'Free 3 Titik Bordir, Furing Peles, Resleting.',
      daftarHarga: [
        { bahanId: b['amerikan-drill'].id, harga: 125000 },
        { bahanId: b['nagata-drill'].id, harga: 135000 },
      ]
    },
    {
      id: 'jersey',
      nama: 'Jersey Full Printing',
      kategori: 'Jersey',
      deskripsi: 'Full Printing. Tambahan Lengan Panjang Rp 5.000, Tambahan Kerah Rp 5.000.',
      daftarHarga: [
        { bahanId: b['milano'].id, harga: 125000 },
        { bahanId: b['embosh'].id, harga: 135000 },
      ]
    },
  ];

  for (const produk of produkList) {
    await prisma.produk.create({
      data: {
        id: produk.id,
        nama: produk.nama,
        kategori: produk.kategori,
        deskripsi: produk.deskripsi,
        daftarHarga: {
          create: produk.daftarHarga
        }
      }
    });
  }
  // 5. Bikin Akun Admin & Owner
  await prisma.user.upsert({
    where: { email: 'admin@rrkonveksi.com' },
    update: {},
    create: {
      nama: 'Admin RR',
      email: 'admin@rrkonveksi.com',
      password: 'admin123', // Nanti kita hash di production
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'owner@rrkonveksi.com' },
    update: {},
    create: {
      nama: 'Owner RR',
      email: 'owner@rrkonveksi.com',
      password: 'owner123', 
      role: 'owner',
    },
  });
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());