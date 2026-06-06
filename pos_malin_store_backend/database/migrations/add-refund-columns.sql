-- ================================================================
-- Add Refund System Columns to tb_sale_item
-- ================================================================
-- Usage: mysql -u root -p pos_malin_store < database/migrations/add-refund-columns.sql
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. Add missing refund-related columns to tb_sale_item
-- ================================================================

-- Add cancel_reason column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='cancel_reason')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `cancel_reason` TEXT DEFAULT NULL AFTER `transfer_reference`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Add refund_status column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='refund_status')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `refund_status` VARCHAR(20) DEFAULT NULL AFTER `cancel_reason`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Add cancel_previous_status column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='cancel_previous_status')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `cancel_previous_status` INT DEFAULT NULL AFTER `refund_status`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Add refund_bank_name column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='refund_bank_name')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `refund_bank_name` VARCHAR(100) DEFAULT NULL AFTER `cancel_previous_status`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Add refund_account_number column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='refund_account_number')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `refund_account_number` VARCHAR(50) DEFAULT NULL AFTER `refund_bank_name`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Add refund_account_name column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='refund_account_name')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `refund_account_name` VARCHAR(150) DEFAULT NULL AFTER `refund_account_number`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Add total_refunded column
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='total_refunded')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `total_refunded` DECIMAL(15,2) DEFAULT 0.00 AFTER `refund_account_name`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Refund columns added successfully
-- ================================================================