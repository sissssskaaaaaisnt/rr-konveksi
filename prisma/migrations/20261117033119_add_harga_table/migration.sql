/*
  Warnings:

  - You are about to drop the column `harga` on the `produk` table. All the data in the column will be lost.
  - You are about to drop the `material` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterTable
ALTER TABLE `produk` DROP COLUMN `harga`;

-- DropTable
DROP TABLE `material`;

-- CreateTable
CREATE TABLE `Bahan` (
    `id` VARCHAR(191) NOT NULL,
    `nama` VARCHAR(191) NOT NULL,
    `deskripsi` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Harga` (
    `id` VARCHAR(191) NOT NULL,
    `produkId` VARCHAR(191) NOT NULL,
    `bahanId` VARCHAR(191) NOT NULL,
    `harga` INTEGER NOT NULL,
    `keterangan` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Harga` ADD CONSTRAINT `Harga_produkId_fkey` FOREIGN KEY (`produkId`) REFERENCES `Produk`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Harga` ADD CONSTRAINT `Harga_bahanId_fkey` FOREIGN KEY (`bahanId`) REFERENCES `Bahan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
