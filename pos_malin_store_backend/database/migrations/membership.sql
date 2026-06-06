-- ================================================================
-- Malin POS — Membership & Loyalty System
-- ================================================================
-- ⚠️  ສາມາດ run ຊ້ຳໄດ້ (idempotent)
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. CREATE tb_membership_tier
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_membership_tier` (
  `tier_id`          INT           NOT NULL AUTO_INCREMENT,
  `tier_name`        VARCHAR(50)   NOT NULL,
  `tier_icon`        VARCHAR(10)   DEFAULT '🥉',
  `min_spent`        DECIMAL(15,2) NOT NULL DEFAULT 0,
  `max_spent`        DECIMAL(15,2) DEFAULT NULL COMMENT 'NULL = ບໍ່ມີຂອບເຂດ',
  `earn_multiplier`  DECIMAL(4,2)  NOT NULL DEFAULT 1.00,
  `sort_order`       INT           DEFAULT 1,
  PRIMARY KEY (`tier_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tb_membership_tier`
  (`tier_id`, `tier_name`, `tier_icon`, `min_spent`, `max_spent`, `earn_multiplier`, `sort_order`) VALUES
  (1, 'Bronze',   '🥉',   0,          500000,    1.00, 1),
  (2, 'Silver',   '🥈',   500001,     2000000,   1.50, 2),
  (3, 'Gold',     '🥇',   2000001,    5000000,   2.00, 3),
  (4, 'Platinum', '💎',   5000001,    NULL,       3.00, 4);

-- ================================================================
-- 2. CREATE tb_points_transaction (audit log)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_points_transaction` (
  `txn_id`         INT          NOT NULL AUTO_INCREMENT,
  `customer_id`    INT          NOT NULL,
  `txn_type`       ENUM('earn','redeem','expire','adjust') NOT NULL DEFAULT 'earn',
  `points`         INT          NOT NULL,
  `balance_after`  INT          NOT NULL DEFAULT 0,
  `reference_type` VARCHAR(50)  DEFAULT NULL COMMENT 'sale, manual, expire',
  `reference_id`   INT          DEFAULT NULL,
  `note`           TEXT         DEFAULT NULL,
  `created_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_by`     INT          DEFAULT NULL,
  PRIMARY KEY (`txn_id`),
  INDEX `idx_pt_customer`   (`customer_id`),
  INDEX `idx_pt_type`       (`txn_type`),
  INDEX `idx_pt_created`    (`created_at`),
  INDEX `idx_pt_reference`  (`reference_type`, `reference_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 3. ALTER tb_customers — ເພີ່ມ membership fields
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_customers' AND COLUMN_NAME='tier_id')>0,'SELECT 1','ALTER TABLE `tb_customers` ADD COLUMN `tier_id` INT NOT NULL DEFAULT 1 AFTER `points`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_customers' AND COLUMN_NAME='total_earned_points')>0,'SELECT 1','ALTER TABLE `tb_customers` ADD COLUMN `total_earned_points` INT NOT NULL DEFAULT 0 AFTER `tier_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_customers' AND COLUMN_NAME='total_spent')>0,'SELECT 1','ALTER TABLE `tb_customers` ADD COLUMN `total_spent` DECIMAL(15,2) NOT NULL DEFAULT 0 AFTER `total_earned_points`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_customers' AND COLUMN_NAME='total_spent_12m')>0,'SELECT 1','ALTER TABLE `tb_customers` ADD COLUMN `total_spent_12m` DECIMAL(15,2) NOT NULL DEFAULT 0 AFTER `total_spent`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- FK tier_id → tb_membership_tier
SET @s = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='tb_customers' AND CONSTRAINT_NAME='fk_customer_tier')>0,'ALTER TABLE `tb_customers` DROP FOREIGN KEY `fk_customer_tier`','SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
ALTER TABLE `tb_customers` ADD CONSTRAINT `fk_customer_tier` FOREIGN KEY (`tier_id`) REFERENCES `tb_membership_tier`(`tier_id`) ON UPDATE CASCADE ON DELETE RESTRICT;

-- ================================================================
-- 4. ALTER tb_settings — ເພີ່ມ points settings
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_settings' AND COLUMN_NAME='points_enabled')>0,'SELECT 1','ALTER TABLE `tb_settings` ADD COLUMN `points_enabled` TINYINT(1) NOT NULL DEFAULT 1 AFTER `vat_inclusive`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_settings' AND COLUMN_NAME='points_earn_per')>0,'SELECT 1','ALTER TABLE `tb_settings` ADD COLUMN `points_earn_per` INT NOT NULL DEFAULT 10000 AFTER `points_enabled`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_settings' AND COLUMN_NAME='points_redeem_per')>0,'SELECT 1','ALTER TABLE `tb_settings` ADD COLUMN `points_redeem_per` INT NOT NULL DEFAULT 100 AFTER `points_earn_per`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_settings' AND COLUMN_NAME='points_redeem_value')>0,'SELECT 1','ALTER TABLE `tb_settings` ADD COLUMN `points_redeem_value` INT NOT NULL DEFAULT 10000 AFTER `points_redeem_per`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 5. Backfill: sync existing points → total_earned_points
-- ================================================================
UPDATE `tb_customers` SET `total_earned_points` = `points` WHERE `total_earned_points` = 0 AND `points` > 0;

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Membership migration complete
-- ================================================================
