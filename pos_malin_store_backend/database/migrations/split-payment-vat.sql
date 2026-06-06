-- ================================================================
-- Malin POS — Split Payment + VAT per Item Migration
-- ================================================================
-- ວິທີໃຊ້: paste ໃນ DBeaver → Alt+X
-- ⚠️  ສາມາດ run ຊ້ຳໄດ້ (idempotent)
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. CREATE tb_vat_type
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_vat_type` (
  `vat_type_id` INT          NOT NULL AUTO_INCREMENT,
  `vat_name`    VARCHAR(100) NOT NULL,
  `vat_rate`    DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `description` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`vat_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tb_vat_type` (`vat_type_id`, `vat_name`, `vat_rate`, `description`) VALUES
  (1, 'ບໍ່ມີ VAT',       0.00, 'ສິນຄ້າທີ່ຍົກເວັ້ນ VAT'),
  (2, 'VAT 10%',         10.00, 'ອັດຕາ VAT ມາດຕະຖານລາວ'),
  (3, 'ສູນ (Zero-rated)', 0.00, 'ສ່ົງອອກ / ຍົກເວັ້ນ');

-- ================================================================
-- 2. CREATE tb_settings (vat_enabled, vat_inclusive)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tb_settings` (
  `id`            INT        NOT NULL AUTO_INCREMENT,
  `vat_enabled`   TINYINT(1) NOT NULL DEFAULT 1  COMMENT '1=ເປີດ VAT ທົ່ວລະບົບ',
  `vat_inclusive` TINYINT(1) NOT NULL DEFAULT 0  COMMENT '1=ລາຄາລວມ VAT ຢູ່ແລ້ວ',
  `updated_at`    DATETIME   DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `updated_by`    INT        DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ໃສ່ default row (id=1 ດຽວ)
INSERT IGNORE INTO `tb_settings` (`id`, `vat_enabled`, `vat_inclusive`) VALUES (1, 1, 0);

-- ================================================================
-- 3. ALTER tb_item_product — ເພີ່ມ vat_type_id (default=2 ຄື 10%)
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_item_product' AND COLUMN_NAME='vat_type_id')>0,'SELECT 1','ALTER TABLE `tb_item_product` ADD COLUMN `vat_type_id` INT NOT NULL DEFAULT 2 AFTER `status_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- FK
SET @s = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='tb_item_product' AND CONSTRAINT_NAME='fk_product_vat')>0,'ALTER TABLE `tb_item_product` DROP FOREIGN KEY `fk_product_vat`','SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
ALTER TABLE `tb_item_product` ADD CONSTRAINT `fk_product_vat` FOREIGN KEY (`vat_type_id`) REFERENCES `tb_vat_type`(`vat_type_id`) ON UPDATE CASCADE ON DELETE RESTRICT;

-- ================================================================
-- 4. ALTER tb_sale_item — ເພີ່ມ transfer_amount, transfer_reference
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='transfer_amount')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `transfer_amount` DECIMAL(15,2) DEFAULT 0 AFTER `bank_name`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='transfer_reference')>0,'SELECT 1','ALTER TABLE `tb_sale_item` ADD COLUMN `transfer_reference` VARCHAR(100) DEFAULT NULL AFTER `transfer_amount`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 5. SEED tb_payment_type — ເພີ່ມ Split
-- ================================================================
INSERT IGNORE INTO `tb_payment_type` (`payment_type_id`, `payment_type_name`) VALUES (4, 'ສົດ + ໂອນ');

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Split Payment + VAT migration complete
-- ================================================================
