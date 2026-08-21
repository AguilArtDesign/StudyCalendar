-- AlterTable
ALTER TABLE `Notification` ADD COLUMN `reminderId` VARCHAR(36) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Notification_reminderId_key` ON `Notification`(`reminderId`);

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_reminderId_fkey` FOREIGN KEY (`reminderId`) REFERENCES `Reminder`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
