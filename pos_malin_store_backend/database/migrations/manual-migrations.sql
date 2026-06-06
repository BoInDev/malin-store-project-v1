-- ================================================================
-- Malin POS — Manual Migrations (MySQL 5.7+ Compatible)
-- ================================================================
-- ວິທີໃຊ້:
--   mysql -u myuser -p pos_malin_store < database/migrations/manual-migrations.sql
-- ================================================================
-- ⚠️  ສາມາດ run ຊ້ຳໄດ້ (idempotent)
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. ALTER tb_item_product
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_item_product' AND COLUMN_NAME='selling_price')>0,'SELECT 1','ALTER TABLE `tb_item_product` ADD COLUMN `selling_price` DECIMAL(15,2) DEFAULT 0 AFTER `item_value_per_pack`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_item_product' AND COLUMN_NAME='min_stock_alert')>0,'SELECT 1','ALTER TABLE `tb_item_product` ADD COLUMN `min_stock_alert` DECIMAL(10,2) DEFAULT 0 AFTER `selling_price`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_item_product' AND COLUMN_NAME='max_per_order')>0,'SELECT 1','ALTER TABLE `tb_item_product` ADD COLUMN `max_per_order` INT DEFAULT NULL AFTER `min_stock_alert`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 2. ALTER tb_warehouse_stock
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_warehouse_stock' AND COLUMN_NAME='expiry_date')>0,'SELECT 1','ALTER TABLE `tb_warehouse_stock` ADD COLUMN `expiry_date` DATE DEFAULT NULL AFTER `total_quantity`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_warehouse_stock' AND COLUMN_NAME='production_date')>0,'SELECT 1','ALTER TABLE `tb_warehouse_stock` ADD COLUMN `production_date` DATE DEFAULT NULL AFTER `expiry_date`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_warehouse_stock' AND COLUMN_NAME='received_date')>0,'SELECT 1','ALTER TABLE `tb_warehouse_stock` ADD COLUMN `received_date` DATE DEFAULT NULL AFTER `production_date`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 3. ALTER tb_customers
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_customers' AND COLUMN_NAME='email')>0,'SELECT 1','ALTER TABLE `tb_customers` ADD COLUMN `email` VARCHAR(100) DEFAULT NULL AFTER `phone_number`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 4. ALTER tb_employees
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_employees' AND COLUMN_NAME='email')>0,'SELECT 1','ALTER TABLE `tb_employees` ADD COLUMN `email` VARCHAR(100) DEFAULT NULL AFTER `phone_number`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 5. ALTER tb_sale_item
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='float_id')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `float_id` INT DEFAULT NULL AFTER `payment_slip`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='bank_name')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `bank_name` VARCHAR(100) DEFAULT NULL AFTER `float_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 6. CREATE tb_cash_float
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_cash_float` (
  `float_id`        INT           NOT NULL AUTO_INCREMENT,
  `branch_id`       INT           NOT NULL DEFAULT 1,
  `employee_id`     INT           NOT NULL,
  `open_amount`     DECIMAL(15,2) NOT NULL DEFAULT 0,
  `close_amount`    DECIMAL(15,2) DEFAULT NULL,
  `expected_amount` DECIMAL(15,2) DEFAULT NULL,
  `difference`      DECIMAL(15,2) DEFAULT NULL,
  `note`            TEXT          DEFAULT NULL,
  `status`          TINYINT(1)    NOT NULL DEFAULT 1 COMMENT '1=open 0=closed',
  `opened_at`       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closed_at`       DATETIME      DEFAULT NULL,
  `closed_by`       INT           DEFAULT NULL,
  PRIMARY KEY (`float_id`),
  INDEX `idx_cf_employee` (`employee_id`),
  INDEX `idx_cf_status`   (`status`),
  INDEX `idx_cf_opened`   (`opened_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 7. tb_cash_float_sales — REMOVED (ບໍ່ໄດ້ໃຊ້ງານ)
-- ----------------------------------------------------------------
-- ຕາຕະລາງນີ້ບໍ່ໄດ້ຖືກ reference ໂດຍ model ຫຼື repository ໃດ
-- Cash float ↔ sale ແມ່ນ link ຜ່ານ tb_sale_item.float_id ໂດຍກົງ
-- ================================================================

-- ================================================================
-- 8. CREATE tb_activity_log
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_activity_log` (
  `log_id`      INT          NOT NULL AUTO_INCREMENT,
  `user_id`     INT          NOT NULL,
  `user_type`   ENUM('employee','customer') NOT NULL DEFAULT 'employee',
  `action`      VARCHAR(100) NOT NULL     COMMENT 'e.g. CREATE_SALE, CONFIRM_ORDER',
  `entity`      VARCHAR(100) DEFAULT NULL COMMENT 'table/entity name',
  `entity_id`   INT          DEFAULT NULL,
  `description` TEXT         DEFAULT NULL,
  `ip_address`  VARCHAR(45)  DEFAULT NULL,
  `user_agent`  VARCHAR(255) DEFAULT NULL,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`log_id`),
  INDEX `idx_al_user`    (`user_id`, `user_type`),
  INDEX `idx_al_action`  (`action`),
  INDEX `idx_al_entity`  (`entity`, `entity_id`),
  INDEX `idx_al_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 9. FOREIGN KEY CONSTRAINTS (drop-if-exists then add)
-- ================================================================

-- fk_cf_employee: tb_cash_float.employee_id → tb_employees
SET @s = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='tb_cash_float' AND CONSTRAINT_NAME='fk_cf_employee')>0,'ALTER TABLE `tb_cash_float` DROP FOREIGN KEY `fk_cf_employee`','SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
ALTER TABLE `tb_cash_float` ADD CONSTRAINT `fk_cf_employee` FOREIGN KEY (`employee_id`) REFERENCES `tb_employees`(`employee_id`) ON UPDATE CASCADE ON DELETE RESTRICT;

-- fk_cf_closed_by: tb_cash_float.closed_by → tb_employees
SET @s = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='tb_cash_float' AND CONSTRAINT_NAME='fk_cf_closed_by')>0,'ALTER TABLE `tb_cash_float` DROP FOREIGN KEY `fk_cf_closed_by`','SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
ALTER TABLE `tb_cash_float` ADD CONSTRAINT `fk_cf_closed_by` FOREIGN KEY (`closed_by`) REFERENCES `tb_employees`(`employee_id`) ON UPDATE CASCADE ON DELETE SET NULL;

-- fk_sale_float: tb_sale_item.float_id → tb_cash_float
SET @s = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND CONSTRAINT_NAME='fk_sale_float')>0,'ALTER TABLE `tb_sale_item` DROP FOREIGN KEY `fk_sale_float`','SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
ALTER TABLE `tb_sale_item` ADD CONSTRAINT `fk_sale_float` FOREIGN KEY (`float_id`) REFERENCES `tb_cash_float`(`float_id`) ON UPDATE CASCADE ON DELETE SET NULL;

-- fk_cfs_float / fk_cfs_sale: REMOVED (tb_cash_float_sales ຖືກລຶບ)

-- ================================================================
-- 10. SEED: tb_roles
-- ================================================================
INSERT IGNORE INTO `tb_roles` (`role_id`, `role_name`) VALUES
  (1, 'Admin'),
  (2, 'Manager'),
  (3, 'Employee'),
  (4, 'Customer');

-- ================================================================
-- 10b. SEED: tb_departs
-- ================================================================
INSERT IGNORE INTO `tb_departs` (`depart_id`, `depart_name`) VALUES
  (1, 'ບໍລິຫານ'),
  (2, 'ຂາຍ'),
  (3, 'ສາງສິນຄ້າ'),
  (4, 'ບັນຊີ');

-- ================================================================
-- 10c. SEED: tb_positions
-- ================================================================
INSERT IGNORE INTO `tb_positions` (`position_id`, `position_name`) VALUES
  (1, 'ຜູ້ຈັດການໃຫຍ່'),
  (2, 'ຜູ້ຈັດການ'),
  (3, 'ພະນັກງານຂາຍ'),
  (4, 'ພະນັກງານສາງ'),
  (5, 'ພະນັກງານບັນຊີ');

-- ================================================================
-- 11. SEED: tb_payment_type
-- ================================================================
INSERT IGNORE INTO `tb_payment_type` (`payment_type_id`, `payment_type_name`) VALUES
  (1, 'ເງິນສົດ'),
  (2, 'ໂອນເງິນ'),
  (3, 'ບັດເຄຣດິດ');

-- ================================================================
-- 12. SEED: tb_payment_status
-- ================================================================
INSERT IGNORE INTO `tb_payment_status` (`payment_status_id`, `payment_status_name`) VALUES
  (1, 'ຊຳລະແລ້ວ'),
  (2, 'ລໍຖ້າຊຳລະ'),
  (3, 'ຍົກເລີກ');

-- ================================================================
-- 13. SEED: tb_request_type
-- ================================================================
INSERT IGNORE INTO `tb_request_type` (`request_type_id`, `request_type_name`) VALUES
  (1, 'ເບີກສິນຄ້າ'),
  (2, 'ຄືນສິນຄ້າ'),
  (3, 'ໂອນສິນຄ້າ');

-- ================================================================
-- 14. SEED: tb_request_status
-- ================================================================
INSERT IGNORE INTO `tb_request_status` (`request_status_id`, `request_status_name`) VALUES
  (1, 'ລໍຖ້າອະນຸມັດ'),
  (2, 'ອະນຸມັດແລ້ວ'),
  (3, 'ປະຕິເສດ'),
  (4, 'ສຳເລັດ');

-- ================================================================
-- 15. ALTER tb_employees — ເພີ່ມ warehouse_id
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_employees' AND COLUMN_NAME='warehouse_id')>0,'SELECT 1','ALTER TABLE `tb_employees` ADD COLUMN `warehouse_id` INT DEFAULT NULL AFTER `position_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- FK: tb_employees.warehouse_id → tb_warehouses
SET @s = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='tb_employees' AND CONSTRAINT_NAME='fk_emp_warehouse')>0,'ALTER TABLE `tb_employees` DROP FOREIGN KEY `fk_emp_warehouse`','SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
ALTER TABLE `tb_employees` ADD CONSTRAINT `fk_emp_warehouse` FOREIGN KEY (`warehouse_id`) REFERENCES `tb_warehouse`(`warehouse_id`) ON UPDATE CASCADE ON DELETE SET NULL;

-- ================================================================
-- 16. ALTER tb_sale_item_detail — ເພີ່ມ unit_cost (COGS snapshot)
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item_detail' AND COLUMN_NAME='unit_cost')>0,'SELECT 1','ALTER TABLE `tb_sale_item_detail` ADD COLUMN `unit_cost` DECIMAL(12,2) NOT NULL DEFAULT 0 AFTER `unit_price`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Migration complete
-- ================================================================
