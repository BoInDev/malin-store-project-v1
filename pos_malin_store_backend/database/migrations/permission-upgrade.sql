-- ================================================================
-- Malin POS — Permission System Upgrade (MySQL 5.7+ Compatible)
-- ================================================================
-- ວິທີໃຊ້: paste ໃນ DBeaver → Execute SQL Script (Alt+X)
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. CREATE tbl_permission_action (ໃໝ່)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tbl_permission_action` (
  `action_id`    INT          NOT NULL AUTO_INCREMENT,
  `action_key`   VARCHAR(50)  NOT NULL,
  `action_name`  VARCHAR(100) NOT NULL,
  `action_icon`  VARCHAR(50)  DEFAULT NULL,
  `sort_order`   INT          DEFAULT 0,
  `created_at`   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`action_id`),
  UNIQUE KEY `uk_action_key` (`action_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tbl_permission_action` (`action_id`, `action_key`, `action_name`, `action_icon`, `sort_order`) VALUES
  (1, 'view',    'ເບິ່ງ',    'Eye',         1),
  (2, 'create',  'ສ້າງ',     'Plus',        2),
  (3, 'edit',    'ແກ້ໄຂ',    'Pencil',      3),
  (4, 'delete',  'ລຶບ',      'Trash',       4),
  (5, 'approve', 'ອະນຸມັດ',  'CheckCircle', 5),
  (6, 'print',   'ພິມ',      'Printer',     6),
  (7, 'export',  'Export',   'Download',    7);

-- ================================================================
-- 2. ALTER tbl_role_use_page — ເພີ່ມ action_id, is_allowed, timestamps
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='action_id')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `action_id` INT DEFAULT 1 AFTER `page_title_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='is_allowed')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `is_allowed` TINYINT(1) DEFAULT 1 AFTER `action_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='created_at')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='updated_at')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='created_by')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `created_by` INT DEFAULT NULL');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- UNIQUE KEY (role_id, page_title_id, action_id)
SET @s = IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND INDEX_NAME='uk_role_page_action')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD UNIQUE KEY `uk_role_page_action` (`role_id`,`page_title_id`,`action_id`)');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- INDEX
SET @s = IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND INDEX_NAME='idx_role_page_action')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD INDEX `idx_role_page_action` (`role_id`,`page_title_id`,`action_id`)');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 3. Seed tbl_header_title (ໝວດເມນູໃຫຍ່)
-- ================================================================
INSERT IGNORE INTO `tbl_header_title` (`header_title_id`, `header_title_name`) VALUES
  (1,  'Dashboard'),
  (2,  'ຈັດການຜູ້ໃຊ້'),
  (3,  'Master Data'),
  (4,  'ສະຖານທີ່'),
  (5,  'ສິນຄ້າ'),
  (6,  'ສາງ'),
  (7,  'ຜູ້ສະໜອງ'),
  (8,  'ການນຳເຂົ້າ'),
  (9,  'ໃບເບີກ'),
  (10, 'ການຂາຍ'),
  (11, 'ເງິນທອນ'),
  (12, 'ລາຍງານ'),
  (13, 'ຕັ້ງຄ່າ');

-- ================================================================
-- 4. Seed tbl_sub_header (ໝວດເມນູຍ່ອຍ)
-- ================================================================
INSERT IGNORE INTO `tbl_sub_header` (`sub_header_id`, `sub_header_name`, `header_title_id`, `icon_code`) VALUES
  (1,  'Dashboard',          1,  'LayoutDashboard'),
  (2,  'ພະນັກງານ',           2,  'UserCog'),
  (3,  'ລູກຄ້າ',              2,  'Users'),
  (4,  'Roles & Permissions', 2,  'Shield'),
  (5,  'ປະເພດສິນຄ້າ',         3,  'FolderTree'),
  (6,  'ຫົວໜ່ວຍ',             3,  'Package'),
  (7,  'ຕຳແໜ່ງ',              3,  'Briefcase'),
  (8,  'ພະແນກ',               3,  'Building2'),
  (9,  'ແຂວງ',                4,  'Map'),
  (10, 'ເມືອງ',               4,  'Map'),
  (11, 'ບ້ານ',                4,  'Map'),
  (12, 'ສາຂາ',                4,  'Store'),
  (13, 'ສິນຄ້າ',              5,  'ShoppingBag'),
  (14, 'ສາງ',                 6,  'Warehouse'),
  (15, 'ສະຕັອກ',              6,  'Boxes'),
  (16, 'ການເຄື່ອນຍ້າຍ',       6,  'ArrowLeftRight'),
  (17, 'ຜູ້ສະໜອງ',            7,  'Truck'),
  (18, 'ການນຳເຂົ້າ',          8,  'ShoppingCart'),
  (19, 'ໃບເບີກ',              9,  'FileText'),
  (20, 'POS ຂາຍ',             10, 'ShoppingBag'),
  (21, 'ປະຫວັດການຂາຍ',       10, 'Clock'),
  (22, 'ຄຳສັ່ງຊື້ລູກຄ້າ',      10, 'Package'),
  (23, 'ເງິນທອນ',             11, 'Wallet'),
  (24, 'ລາຍງານຂາຍ',          12, 'BarChart3'),
  (25, 'ລາຍງານສະຕັອກ',       12, 'BarChart'),
  (26, 'ລາຍງານລູກຄ້າ',       12, 'TrendingUp'),
  (27, 'ຕັ້ງຄ່າທົ່ວໄປ',       13, 'Settings');

-- ================================================================
-- 5. Seed tbl_page_title (ໜ້າຍ່ອຍ)
-- ================================================================
INSERT IGNORE INTO `tbl_page_title` (`page_title_id`, `page_title_name`, `page_title_file_name`, `sub_header_id`) VALUES
  (1,  'Dashboard',           '/dashboard',          1),
  (2,  'ລາຍການພະນັກງານ',      '/users/employees',    2),
  (3,  'ລາຍການລູກຄ້າ',        '/users/customers',    3),
  (4,  'Role Permissions',    '/users/roles',        4),
  (5,  'ປະເພດສິນຄ້າ',          '/master/categories',  5),
  (6,  'ຫົວໜ່ວຍ',               '/master/pack-types',  6),
  (7,  'ຕຳແໜ່ງ',                '/master/positions',   7),
  (8,  'ພະແນກ',                 '/master/departs',     8),
  (9,  'ແຂວງ',                  '/location/provinces', 9),
  (10, 'ເມືອງ',                 '/location/districts', 10),
  (11, 'ບ້ານ',                  '/location/villages',  11),
  (12, 'ສາຂາ',                  '/location/branches',  12),
  (13, 'ສິນຄ້າ',                '/products',           13),
  (14, 'ສາງ',                   '/warehouse',          14),
  (15, 'ສະຕັອກ',                '/warehouse/stocks',   15),
  (16, 'ການເຄື່ອນຍ້າຍ',        '/warehouse/movements',16),
  (17, 'ຜູ້ສະໜອງ',              '/suppliers',          17),
  (18, 'ການນຳເຂົ້າ',            '/purchases',          18),
  (19, 'ໃບເບີກ',                '/requests',           19),
  (20, 'POS ຂາຍ',               '/sales/pos',          20),
  (21, 'ປະຫວັດການຂາຍ',         '/sales/history',      21),
  (22, 'ຄຳສັ່ງຊື້ລູກຄ້າ',       '/customer-orders',    22),
  (23, 'ເງິນທອນ',               '/cash-float',         23),
  (24, 'ລາຍງານຂາຍ',            '/reports/sales',      24),
  (25, 'ລາຍງານສະຕັອກ',         '/reports/stock',      25),
  (26, 'ລາຍງານລູກຄ້າ',         '/reports/customers',  26),
  (27, 'ຕັ້ງຄ່າ',               '/settings',           27);

-- ================================================================
-- 6. CREATE tbl_user_permission_override (ໃໝ່)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tbl_user_permission_override` (
  `override_id`    INT          NOT NULL AUTO_INCREMENT,
  `user_id`        INT          NOT NULL,
  `user_type`      ENUM('employee','customer') NOT NULL DEFAULT 'employee',
  `header_title_id` INT         DEFAULT NULL,
  `sub_header_id`  INT          DEFAULT NULL,
  `page_title_id`  INT          NOT NULL,
  `action_id`      INT          NOT NULL,
  `is_allowed`     TINYINT(1)   NOT NULL DEFAULT 1,
  `reason`         TEXT         DEFAULT NULL,
  `created_at`     DATETIME     DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by`     INT          DEFAULT NULL,
  PRIMARY KEY (`override_id`),
  UNIQUE KEY `uk_user_page_action` (`user_id`, `user_type`, `page_title_id`, `action_id`),
  INDEX `idx_upo_user`  (`user_id`, `user_type`),
  INDEX `idx_upo_page`  (`page_title_id`),
  FOREIGN KEY (`page_title_id`) REFERENCES `tbl_page_title`(`page_title_id`) ON DELETE CASCADE,
  FOREIGN KEY (`action_id`) REFERENCES `tbl_permission_action`(`action_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 7. Seed Role Permissions
-- ================================================================

-- Admin (role_id=1): ທຸກໜ້າ × ທຸກ action
INSERT IGNORE INTO `tbl_role_use_page`
  (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`)
SELECT 1, sh.header_title_id, p.sub_header_id, p.page_title_id, a.action_id, 1
FROM `tbl_page_title` p
JOIN `tbl_sub_header` sh ON p.sub_header_id = sh.sub_header_id
CROSS JOIN `tbl_permission_action` a;

-- Manager (role_id=2): ສາງ + ສິນຄ້າ + ຊື້ + ເບີກ + ລາຍງານ
INSERT IGNORE INTO `tbl_role_use_page`
  (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`) VALUES
  (2, 1,  1,  1,  1, 1),
  (2, 5,  13, 13, 1, 1), (2, 5,  13, 13, 3, 1),
  (2, 6,  14, 14, 1, 1), (2, 6,  14, 14, 2, 1), (2, 6,  14, 14, 3, 1),
  (2, 6,  15, 15, 1, 1), (2, 6,  15, 15, 2, 1), (2, 6,  15, 15, 3, 1),
  (2, 6,  16, 16, 1, 1),
  (2, 7,  17, 17, 1, 1), (2, 7,  17, 17, 2, 1), (2, 7,  17, 17, 3, 1), (2, 7, 17, 17, 4, 1),
  (2, 8,  18, 18, 1, 1), (2, 8,  18, 18, 2, 1), (2, 8,  18, 18, 3, 1), (2, 8, 18, 18, 5, 1),
  (2, 9,  19, 19, 1, 1), (2, 9,  19, 19, 5, 1),
  (2, 12, 24, 24, 1, 1), (2, 12, 25, 25, 1, 1), (2, 12, 26, 26, 1, 1);

-- Employee (role_id=3): ຂາຍ + Cash Float + ໃບເບີກ
INSERT IGNORE INTO `tbl_role_use_page`
  (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`) VALUES
  (3, 1,  1,  1,  1, 1),
  (3, 5,  13, 13, 1, 1),
  (3, 10, 20, 20, 1, 1), (3, 10, 20, 20, 2, 1),
  (3, 10, 21, 21, 1, 1), (3, 10, 21, 21, 6, 1),
  (3, 10, 22, 22, 1, 1), (3, 10, 22, 22, 3, 1),
  (3, 11, 23, 23, 1, 1), (3, 11, 23, 23, 2, 1),
  (3, 9,  19, 19, 1, 1), (3, 9,  19, 19, 2, 1);

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Permission upgrade complete
-- ================================================================
-- ================================================================
-- Malin POS — Permission System Upgrade (MySQL 5.7+ Compatible)
-- ================================================================
-- ວິທີໃຊ້: paste ໃນ DBeaver → Execute SQL Script (Alt+X)
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. CREATE tbl_permission_action (ໃໝ່)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tbl_permission_action` (
  `action_id`    INT          NOT NULL AUTO_INCREMENT,
  `action_key`   VARCHAR(50)  NOT NULL,
  `action_name`  VARCHAR(100) NOT NULL,
  `action_icon`  VARCHAR(50)  DEFAULT NULL,
  `sort_order`   INT          DEFAULT 0,
  `created_at`   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`action_id`),
  UNIQUE KEY `uk_action_key` (`action_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tbl_permission_action` (`action_id`, `action_key`, `action_name`, `action_icon`, `sort_order`) VALUES
  (1, 'view',    'ເບິ່ງ',    'Eye',         1),
  (2, 'create',  'ສ້າງ',     'Plus',        2),
  (3, 'edit',    'ແກ້ໄຂ',    'Pencil',      3),
  (4, 'delete',  'ລຶບ',      'Trash',       4),
  (5, 'approve', 'ອະນຸມັດ',  'CheckCircle', 5),
  (6, 'print',   'ພິມ',      'Printer',     6),
  (7, 'export',  'Export',   'Download',    7);

-- ================================================================
-- 2. ALTER tbl_role_use_page — ເພີ່ມ action_id, is_allowed, timestamps
-- ================================================================
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='action_id')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `action_id` INT DEFAULT 1 AFTER `page_title_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='is_allowed')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `is_allowed` TINYINT(1) DEFAULT 1 AFTER `action_id`');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='created_at')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='updated_at')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND COLUMN_NAME='created_by')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD COLUMN `created_by` INT DEFAULT NULL');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- UNIQUE KEY (role_id, page_title_id, action_id)
SET @s = IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND INDEX_NAME='uk_role_page_action')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD UNIQUE KEY `uk_role_page_action` (`role_id`,`page_title_id`,`action_id`)');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- INDEX
SET @s = IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tbl_role_use_page' AND INDEX_NAME='idx_role_page_action')>0,'SELECT 1','ALTER TABLE `tbl_role_use_page` ADD INDEX `idx_role_page_action` (`role_id`,`page_title_id`,`action_id`)');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ================================================================
-- 3. Seed tbl_header_title (ໝວດເມນູໃຫຍ່)
-- ================================================================
INSERT IGNORE INTO `tbl_header_title` (`header_title_id`, `header_title_name`) VALUES
  (1,  'Dashboard'),
  (2,  'ຈັດການຜູ້ໃຊ້'),
  (3,  'Master Data'),
  (4,  'ສະຖານທີ່'),
  (5,  'ສິນຄ້າ'),
  (6,  'ສາງ'),
  (7,  'ຜູ້ສະໜອງ'),
  (8,  'ການນຳເຂົ້າ'),
  (9,  'ໃບເບີກ'),
  (10, 'ການຂາຍ'),
  (11, 'ເງິນທອນ'),
  (12, 'ລາຍງານ'),
  (13, 'ຕັ້ງຄ່າ');

-- ================================================================
-- 4. Seed tbl_sub_header (ໝວດເມນູຍ່ອຍ)
-- ================================================================
INSERT IGNORE INTO `tbl_sub_header` (`sub_header_id`, `sub_header_name`, `header_title_id`, `icon_code`) VALUES
  (1,  'Dashboard',          1,  'LayoutDashboard'),
  (2,  'ພະນັກງານ',           2,  'UserCog'),
  (3,  'ລູກຄ້າ',              2,  'Users'),
  (4,  'Roles & Permissions', 2,  'Shield'),
  (5,  'ປະເພດສິນຄ້າ',         3,  'FolderTree'),
  (6,  'ຫົວໜ່ວຍ',             3,  'Package'),
  (7,  'ຕຳແໜ່ງ',              3,  'Briefcase'),
  (8,  'ພະແນກ',               3,  'Building2'),
  (9,  'ແຂວງ',                4,  'Map'),
  (10, 'ເມືອງ',               4,  'Map'),
  (11, 'ບ້ານ',                4,  'Map'),
  (12, 'ສາຂາ',                4,  'Store'),
  (13, 'ສິນຄ້າ',              5,  'ShoppingBag'),
  (14, 'ສາງ',                 6,  'Warehouse'),
  (15, 'ສະຕັອກ',              6,  'Boxes'),
  (16, 'ການເຄື່ອນຍ້າຍ',       6,  'ArrowLeftRight'),
  (17, 'ຜູ້ສະໜອງ',            7,  'Truck'),
  (18, 'ການນຳເຂົ້າ',          8,  'ShoppingCart'),
  (19, 'ໃບເບີກ',              9,  'FileText'),
  (20, 'POS ຂາຍ',             10, 'ShoppingBag'),
  (21, 'ປະຫວັດການຂາຍ',       10, 'Clock'),
  (22, 'ຄຳສັ່ງຊື້ລູກຄ້າ',      10, 'Package'),
  (23, 'ເງິນທອນ',             11, 'Wallet'),
  (24, 'ລາຍງານຂາຍ',          12, 'BarChart3'),
  (25, 'ລາຍງານສະຕັອກ',       12, 'BarChart'),
  (26, 'ລາຍງານລູກຄ້າ',       12, 'TrendingUp'),
  (27, 'ຕັ້ງຄ່າທົ່ວໄປ',       13, 'Settings');

-- ================================================================
-- 5. Seed tbl_page_title (ໜ້າຍ່ອຍ)
-- ================================================================
INSERT IGNORE INTO `tbl_page_title` (`page_title_id`, `page_title_name`, `page_title_file_name`, `sub_header_id`) VALUES
  (1,  'Dashboard',           '/dashboard',          1),
  (2,  'ລາຍການພະນັກງານ',      '/users/employees',    2),
  (3,  'ລາຍການລູກຄ້າ',        '/users/customers',    3),
  (4,  'Role Permissions',    '/users/roles',        4),
  (5,  'ປະເພດສິນຄ້າ',          '/master/categories',  5),
  (6,  'ຫົວໜ່ວຍ',               '/master/pack-types',  6),
  (7,  'ຕຳແໜ່ງ',                '/master/positions',   7),
  (8,  'ພະແນກ',                 '/master/departs',     8),
  (9,  'ແຂວງ',                  '/location/provinces', 9),
  (10, 'ເມືອງ',                 '/location/districts', 10),
  (11, 'ບ້ານ',                  '/location/villages',  11),
  (12, 'ສາຂາ',                  '/location/branches',  12),
  (13, 'ສິນຄ້າ',                '/products',           13),
  (14, 'ສາງ',                   '/warehouse',          14),
  (15, 'ສະຕັອກ',                '/warehouse/stocks',   15),
  (16, 'ການເຄື່ອນຍ້າຍ',        '/warehouse/movements',16),
  (17, 'ຜູ້ສະໜອງ',              '/suppliers',          17),
  (18, 'ການນຳເຂົ້າ',            '/purchases',          18),
  (19, 'ໃບເບີກ',                '/requests',           19),
  (20, 'POS ຂາຍ',               '/sales/pos',          20),
  (21, 'ປະຫວັດການຂາຍ',         '/sales/history',      21),
  (22, 'ຄຳສັ່ງຊື້ລູກຄ້າ',       '/customer-orders',    22),
  (23, 'ເງິນທອນ',               '/cash-float',         23),
  (24, 'ລາຍງານຂາຍ',            '/reports/sales',      24),
  (25, 'ລາຍງານສະຕັອກ',         '/reports/stock',      25),
  (26, 'ລາຍງານລູກຄ້າ',         '/reports/customers',  26),
  (27, 'ຕັ້ງຄ່າ',               '/settings',           27);

-- ================================================================
-- 6. CREATE tbl_user_permission_override (ໃໝ່)
-- ================================================================
CREATE TABLE IF NOT EXISTS `tbl_user_permission_override` (
  `override_id`    INT          NOT NULL AUTO_INCREMENT,
  `user_id`        INT          NOT NULL,
  `user_type`      ENUM('employee','customer') NOT NULL DEFAULT 'employee',
  `header_title_id` INT         DEFAULT NULL,
  `sub_header_id`  INT          DEFAULT NULL,
  `page_title_id`  INT          NOT NULL,
  `action_id`      INT          NOT NULL,
  `is_allowed`     TINYINT(1)   NOT NULL DEFAULT 1,
  `reason`         TEXT         DEFAULT NULL,
  `created_at`     DATETIME     DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by`     INT          DEFAULT NULL,
  PRIMARY KEY (`override_id`),
  UNIQUE KEY `uk_user_page_action` (`user_id`, `user_type`, `page_title_id`, `action_id`),
  INDEX `idx_upo_user`  (`user_id`, `user_type`),
  INDEX `idx_upo_page`  (`page_title_id`),
  FOREIGN KEY (`page_title_id`) REFERENCES `tbl_page_title`(`page_title_id`) ON DELETE CASCADE,
  FOREIGN KEY (`action_id`) REFERENCES `tbl_permission_action`(`action_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 7. Seed Role Permissions
-- ================================================================

-- Admin (role_id=1): ທຸກໜ້າ × ທຸກ action
INSERT IGNORE INTO `tbl_role_use_page`
  (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`)
SELECT 1, sh.header_title_id, p.sub_header_id, p.page_title_id, a.action_id, 1
FROM `tbl_page_title` p
JOIN `tbl_sub_header` sh ON p.sub_header_id = sh.sub_header_id
CROSS JOIN `tbl_permission_action` a;

-- Manager (role_id=2): ສາງ + ສິນຄ້າ + ຊື້ + ເບີກ + ລາຍງານ
INSERT IGNORE INTO `tbl_role_use_page`
  (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`) VALUES
  (2, 1,  1,  1,  1, 1),
  (2, 5,  13, 13, 1, 1), (2, 5,  13, 13, 3, 1),
  (2, 6,  14, 14, 1, 1), (2, 6,  14, 14, 2, 1), (2, 6,  14, 14, 3, 1),
  (2, 6,  15, 15, 1, 1), (2, 6,  15, 15, 2, 1), (2, 6,  15, 15, 3, 1),
  (2, 6,  16, 16, 1, 1),
  (2, 7,  17, 17, 1, 1), (2, 7,  17, 17, 2, 1), (2, 7,  17, 17, 3, 1), (2, 7, 17, 17, 4, 1),
  (2, 8,  18, 18, 1, 1), (2, 8,  18, 18, 2, 1), (2, 8,  18, 18, 3, 1), (2, 8, 18, 18, 5, 1),
  (2, 9,  19, 19, 1, 1), (2, 9,  19, 19, 5, 1),
  (2, 12, 24, 24, 1, 1), (2, 12, 25, 25, 1, 1), (2, 12, 26, 26, 1, 1);

-- Employee (role_id=3): ຂາຍ + Cash Float + ໃບເບີກ
INSERT IGNORE INTO `tbl_role_use_page`
  (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`) VALUES
  (3, 1,  1,  1,  1, 1),
  (3, 5,  13, 13, 1, 1),
  (3, 10, 20, 20, 1, 1), (3, 10, 20, 20, 2, 1),
  (3, 10, 21, 21, 1, 1), (3, 10, 21, 21, 6, 1),
  (3, 10, 22, 22, 1, 1), (3, 10, 22, 22, 3, 1),
  (3, 11, 23, 23, 1, 1), (3, 11, 23, 23, 2, 1),
  (3, 9,  19, 19, 1, 1), (3, 9,  19, 19, 2, 1);

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Permission upgrade complete
-- ================================================================
