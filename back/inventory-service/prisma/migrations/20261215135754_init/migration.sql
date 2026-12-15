-- CreateTable
CREATE TABLE `Asset` (
    `id` VARCHAR(30) NOT NULL,
    `inventoryCode` VARCHAR(80) NOT NULL,
    `name` VARCHAR(180) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `qrUrl` TEXT NOT NULL,
    `responsible` VARCHAR(160) NOT NULL,
    `location` VARCHAR(180) NOT NULL,
    `status` ENUM('ACTIVE', 'MAINTENANCE', 'RETIRED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Asset_inventoryCode_key`(`inventoryCode`),
    INDEX `Asset_responsible_idx`(`responsible`),
    INDEX `Asset_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
