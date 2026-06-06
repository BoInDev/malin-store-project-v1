-- ================================================================
-- Malin POS — Cash Denomination & Count Tables
-- ================================================================
SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. CREATE tb_cash_denomination (ໃບເງິນ LAK)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_cash_denomination` (
  `denomination_id` INT     NOT NULL AUTO_INCREMENT,
  `amount`          INT     NOT NULL COMMENT 'ມູນຄ່າ ກີບ',
  `label`           VARCHAR(50) NOT NULL,
  `sort_order`      INT     DEFAULT 0,
  PRIMARY KEY (`denomination_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tb_cash_denomination` (`denomination_id`, `amount`, `label`, `sort_order`) VALUES
  (1,  1000,    '1,000',   1),
  (2,  2000,    '2,000',   2),
  (3,  5000,    '5,000',   3),
  (4,  10000,   '10,000',  4),
  (5,  20000,   '20,000',  5),
  (6,  50000,   '50,000',  6),
  (7,  100000,  '100,000', 7),
  (8,  200000,  '200,000', 8),
  (9,  500000,  '500,000', 9),
  (10, 1000000, '1,000,000', 10);

-- ================================================================
-- 2. CREATE tb_cash_count (ການນັບເງິນ)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_cash_count` (
  `count_id`        INT           NOT NULL AUTO_INCREMENT,
  `float_id`        INT           NOT NULL,
  `denomination_id` INT           NOT NULL,
  `quantity`        INT           NOT NULL DEFAULT 0,
  `subtotal`        DECIMAL(15,2) NOT NULL DEFAULT 0,
  `count_type`      ENUM('open','close') NOT NULL,
  `created_at`      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`count_id`),
  INDEX `idx_cc_float`  (`float_id`),
  INDEX `idx_cc_type`   (`count_type`),
  FOREIGN KEY (`float_id`) REFERENCES `tb_cash_float`(`float_id`) ON DELETE CASCADE,
  FOREIGN KEY (`denomination_id`) REFERENCES `tb_cash_denomination`(`denomination_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
-- ✅ Denomination migration complete
