/*
  Warnings:

  - You are about to drop the column `qrUrl` on the `Asset` table. All the data in the column will be lost.
  - Added the required column `qrImagePath` to the `Asset` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Asset` DROP COLUMN `qrUrl`,
    ADD COLUMN `qrImagePath` VARCHAR(512) NOT NULL;
