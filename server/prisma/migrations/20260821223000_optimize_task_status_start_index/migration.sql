-- The dashboard filters by user and status, then orders upcoming tasks by startDate.
-- The previous two-column index remains covered by the leftmost prefix of this index.
DROP INDEX `Task_userId_status_idx` ON `Task`;
CREATE INDEX `Task_userId_status_startDate_idx` ON `Task`(`userId`, `status`, `startDate`);
