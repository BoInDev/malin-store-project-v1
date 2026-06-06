-- ================================================================
-- Malin POS — Cleanup Unused Tables
-- ວັນທີ: 2026-06-02
-- ----------------------------------------------------------------
-- ລ້າງຕາຕະລາງທີ່ບໍ່ໄດ້ໃຊ້ງານ:
--   1. tb_cash_float_sales   — ສ້າງຂຶ້ນແຕ່ບໍ່ມີ model / code ໃຊ້
--   2. tb_use_page           — ລະບົບ permission ເກົ່າ
--   3. tb_role_use_page      — ລະບົບ permission ເກົ່າ (tb_ prefix version)
--   4. tb_permission_action  — ລະບົບ permission ເກົ່າ (tb_ prefix version)
-- ----------------------------------------------------------------
-- ⚠️  ກວດ backup ກ່ອນ run
-- ⚠️  ໃຊ້ SHOW TABLES ຢືນຢັນວ່າ table ຍັງຢູ່ກ່ອນ run
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. ລຶບ tb_cash_float_sales
--    (ສ້າງໃນ manual-migrations.sql ແຕ່ບໍ່ມີ model ຫຼື repository ໃຊ້)
--    Cash float ↔ sale link ຜ່ານ tb_sale_item.float_id ໂດຍກົງ
-- ================================================================
DROP TABLE IF EXISTS `tb_cash_float_sales`;

-- ================================================================
-- 2. ລຶບ old permission system tables (tb_ prefix — ລ້າສະໄໝ)
--    ລະບົບໃໝ່ໃຊ້: tbl_header_title, tbl_sub_header, tbl_page_title,
--                   tbl_role_use_page, tbl_permission_action,
--                   tbl_user_permission_override
-- ================================================================

-- ລຶບ tb_role_use_page ເກົ່າ (ໃຊ້ use_page_id column — ຕ່າງຈາກ tbl_role_use_page)
-- ⚠️  ກວດ: ຕາຕະລາງ tbl_role_use_page ແລະ tb_role_use_page ແມ່ນ 2 ຕາຕະລາງ ທີ່ຕ່າງກັນ
DROP TABLE IF EXISTS `tb_role_use_page`;

-- ລຶບ tb_use_page ເກົ່າ
DROP TABLE IF EXISTS `tb_use_page`;

-- ລຶບ tb_permission_action ເກົ່າ
-- ⚠️  ກວດ: tbl_permission_action (tbl_ prefix) ຍັງຄົງຢູ່ — ລົດ tb_ prefix ເທົ່ານັ້ນ
DROP TABLE IF EXISTS `tb_permission_action`;

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ✅ Cleanup complete
-- ================================================================

-- ກວດສອບ:
-- SHOW TABLES LIKE 'tb_cash_float_sales';    -- ຕ້ອງ empty
-- SHOW TABLES LIKE 'tb_use_page';            -- ຕ້ອງ empty
-- SHOW TABLES LIKE 'tb_role_use_page';       -- ຕ້ອງ empty
-- SHOW TABLES LIKE 'tb_permission_action';   -- ຕ້ອງ empty
-- SHOW TABLES LIKE 'tbl_permission_action';  -- ຕ້ອງຍັງຢູ່ ✓
-- SHOW TABLES LIKE 'tbl_role_use_page';      -- ຕ້ອງຍັງຢູ່ ✓
