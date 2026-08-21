-- Track email delivery independently from internal notifications.
ALTER TABLE `Reminder`
    ADD COLUMN `emailSentAt` DATETIME(3) NULL,
    ADD COLUMN `emailProcessingAt` DATETIME(3) NULL;

CREATE INDEX `Reminder_remindAt_emailSentAt_emailProcessingAt_idx` ON `Reminder`(`remindAt`, `emailSentAt`, `emailProcessingAt`);

-- Single-use, expiring tokens. Only SHA-256 hashes are persisted.
CREATE TABLE `AuthToken` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `type` ENUM('EMAIL_VERIFICATION', 'PASSWORD_RESET') NOT NULL,
    `tokenHash` CHAR(64) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `AuthToken_tokenHash_key`(`tokenHash`),
    INDEX `AuthToken_userId_type_usedAt_idx`(`userId`, `type`, `usedAt`),
    INDEX `AuthToken_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `AuthToken` ADD CONSTRAINT `AuthToken_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
