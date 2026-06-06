-- ================================================================
-- Create Default Admin User for Malin POS
-- ================================================================
-- Usage: mysql -u root -p pos_malin_store < database/migrations/create-default-admin.sql
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. Insert Default Admin User
-- ================================================================
-- Default credentials:
--   Phone: 020-12345678
--   Password: admin123
--   Role: Admin (role_id=1)

-- Check if admin user already exists
SET @admin_exists = (SELECT COUNT(*) FROM tb_employees WHERE phone_number = '020-12345678');

-- Only create if doesn't exist
INSERT INTO `tb_employees` (
  `first_name`,
  `last_name`,
  `phone_number`,
  `password`,
  `role_id`,
  `depart_id`,
  `position_id`,
  `status`,
  `add_date`
)
SELECT
  'Admin',
  'System',
  '020-12345678',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- bcrypt hash of 'admin123'
  1, -- Admin role
  1, -- ບໍລິຫານ department
  1, -- ຜູ້ຈັດການໃຫຍ່ position
  1, -- Active status
  NOW()
WHERE @admin_exists = 0;

-- ================================================================
-- 2. Create Default Warehouse (if needed)
-- ================================================================
INSERT IGNORE INTO `tb_warehouse_type` (`warehouse_type_id`, `warehouse_type_name`) VALUES
  (1, 'ສາງຫຼັກ'),
  (2, 'ສາງຂາຍ');

INSERT IGNORE INTO `tb_warehouse` (
  `warehouse_id`,
  `warehouse_name`,
  `warehouse_type_id`,
  `status`
) VALUES
  (1, 'ສາງຫຼັກ Malin Store', 1, 1);

-- ================================================================
-- 3. Create Default Branch (if needed)
-- ================================================================
INSERT IGNORE INTO `tb_province` (`province_id`, `province_name`) VALUES (1, 'ວຽງຈັນ');
INSERT IGNORE INTO `tb_district` (`district_id`, `district_name`, `province_id`) VALUES (1, 'ສີໂສມວງ', 1);
INSERT IGNORE INTO `tb_village` (`village_id`, `village_name`, `district_id`, `province_id`) VALUES (1, 'ບ້ານຫໍ່ແກ້ວ', 1, 1);

INSERT IGNORE INTO `tb_branch` (
  `branch_id`,
  `branch_name`,
  `village_id`,
  `status`
) VALUES
  (1, 'ສາຂາຫຼັກ Malin Store', 1, 1);

-- ================================================================
-- 4. Assign Admin to Warehouse
-- ================================================================
UPDATE `tb_employees`
SET `warehouse_id` = 1
WHERE `phone_number` = '020-12345678' AND `warehouse_id` IS NULL;

-- ================================================================
-- 5. Create Default Settings
-- ================================================================
INSERT IGNORE INTO `tb_settings` (
  `settings_id`,
  `vat_enabled`,
  `vat_inclusive`
) VALUES (1, 1, 0);

-- ================================================================
-- 6. Create VAT Types
-- ================================================================
INSERT IGNORE INTO `tb_vat_type` (`vat_type_id`, `vat_name`, `vat_rate`) VALUES
  (1, 'ບໍ່ມີ VAT', 0.00),
  (2, 'VAT 7%', 7.00),
  (3, 'VAT 10%', 10.00);

-- ================================================================
-- 7. Create Membership Tiers
-- ================================================================
INSERT IGNORE INTO `tb_membership_tier` (`tier_id`, `tier_name`, `min_points`, `earn_rate`, `discount_percent`) VALUES
  (1, 'Bronze', 0, 1.0, 0),
  (2, 'Silver', 1000, 1.2, 5),
  (3, 'Gold', 5000, 1.5, 10);

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Default Admin Created
-- ================================================================
-- Login Credentials:
--   Phone: 020-12345678
--   Password: admin123
--   Role: Admin
-- ================================================================