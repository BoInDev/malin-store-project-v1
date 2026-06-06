-- ============================================================
-- Management System Migration
-- ວັນທີ: 2026-05-17
-- ============================================================

-- ============================================================
-- 1. ALTER tb_warehouse
-- ============================================================
ALTER TABLE tb_warehouse
  ADD COLUMN IF NOT EXISTS is_shelf      BOOLEAN      DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_main       BOOLEAN      DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS warehouse_code VARCHAR(20)  UNIQUE,
  ADD COLUMN IF NOT EXISTS description   TEXT;

UPDATE tb_warehouse SET is_main = TRUE  WHERE warehouse_id = 1;
UPDATE tb_warehouse SET is_shelf = TRUE WHERE warehouse_id != 1;

-- ============================================================
-- 2. ALTER tb_stock_movements
-- ============================================================
ALTER TABLE tb_stock_movements
  ADD COLUMN IF NOT EXISTS movement_number  VARCHAR(50),
  ADD COLUMN IF NOT EXISTS from_warehouse_id INT,
  ADD COLUMN IF NOT EXISTS to_warehouse_id   INT,
  ADD COLUMN IF NOT EXISTS movement_type     VARCHAR(50),
  ADD COLUMN IF NOT EXISTS reference_type    VARCHAR(50),
  ADD COLUMN IF NOT EXISTS reference_number  VARCHAR(50),
  ADD COLUMN IF NOT EXISTS unit_cost         DECIMAL(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_value       DECIMAL(15,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS balance_before    DECIMAL(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS notes             TEXT,
  ADD COLUMN IF NOT EXISTS performed_by      INT;

ALTER TABLE tb_stock_movements
  ADD INDEX IF NOT EXISTS idx_mv_type      (movement_type),
  ADD INDEX IF NOT EXISTS idx_mv_ref       (reference_type, reference_id),
  ADD INDEX IF NOT EXISTS idx_mv_date      (created_at),
  ADD INDEX IF NOT EXISTS idx_mv_warehouse (from_warehouse_id, to_warehouse_id);

-- ============================================================
-- 3. ALTER tb_request — ເພີ່ມ workflow fields
-- ============================================================
ALTER TABLE tb_request
  ADD COLUMN IF NOT EXISTS request_number   VARCHAR(50) UNIQUE,
  ADD COLUMN IF NOT EXISTS from_warehouse_id INT,
  ADD COLUMN IF NOT EXISTS to_warehouse_id   INT,
  ADD COLUMN IF NOT EXISTS branch_id         INT,
  ADD COLUMN IF NOT EXISTS priority          ENUM('normal','urgent') DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS reason            TEXT,
  ADD COLUMN IF NOT EXISTS notes             TEXT,
  ADD COLUMN IF NOT EXISTS approved_by       INT,
  ADD COLUMN IF NOT EXISTS approved_at       DATETIME,
  ADD COLUMN IF NOT EXISTS rejected_by       INT,
  ADD COLUMN IF NOT EXISTS rejected_at       DATETIME,
  ADD COLUMN IF NOT EXISTS rejected_reason   TEXT,
  ADD COLUMN IF NOT EXISTS picked_by         INT,
  ADD COLUMN IF NOT EXISTS picked_at         DATETIME,
  ADD COLUMN IF NOT EXISTS received_by       INT,
  ADD COLUMN IF NOT EXISTS received_at       DATETIME,
  ADD COLUMN IF NOT EXISTS status            ENUM('draft','pending','approved','rejected','picking','ready','completed','cancelled') DEFAULT 'pending';

ALTER TABLE tb_request
  ADD INDEX IF NOT EXISTS idx_req_status   (status),
  ADD INDEX IF NOT EXISTS idx_req_priority (priority);

-- ============================================================
-- 4. ALTER tb_request_detail
-- ============================================================
ALTER TABLE tb_request_detail
  ADD COLUMN IF NOT EXISTS quantity_requested DECIMAL(12,2),
  ADD COLUMN IF NOT EXISTS quantity_approved  DECIMAL(12,2),
  ADD COLUMN IF NOT EXISTS quantity_picked    DECIMAL(12,2),
  ADD COLUMN IF NOT EXISTS notes              TEXT;

-- ============================================================
-- 5. ALTER tb_activity_log — ເພີ່ມ JSON fields
-- ============================================================
ALTER TABLE tb_activity_log
  ADD COLUMN IF NOT EXISTS old_value JSON,
  ADD COLUMN IF NOT EXISTS new_value JSON;

-- ============================================================
-- 6. ສ້າງ tb_stock_take
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_stock_take (
  stock_take_id    INT            PRIMARY KEY AUTO_INCREMENT,
  take_number      VARCHAR(50)    UNIQUE NOT NULL,
  warehouse_id     INT            NOT NULL,
  branch_id        INT,
  take_date        DATE           NOT NULL,
  status           ENUM('open','counting','completed','adjusted','cancelled') DEFAULT 'open',
  total_items      INT            DEFAULT 0,
  matched_items    INT            DEFAULT 0,
  mismatched_items INT            DEFAULT 0,
  total_variance   DECIMAL(15,2)  DEFAULT 0,
  notes            TEXT,
  created_by       INT            NOT NULL,
  completed_by     INT,
  completed_at     DATETIME,
  adjusted_by      INT,
  adjusted_at      DATETIME,
  created_at       DATETIME       DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_st_warehouse (warehouse_id),
  INDEX idx_st_status    (status),
  INDEX idx_st_date      (take_date)
);

-- ============================================================
-- 7. ສ້າງ tb_stock_take_detail
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_stock_take_detail (
  detail_id        INT            PRIMARY KEY AUTO_INCREMENT,
  stock_take_id    INT            NOT NULL,
  item_product_id  INT            NOT NULL,
  system_quantity  DECIMAL(12,2),
  actual_quantity  DECIMAL(12,2),
  variance         DECIMAL(12,2),
  unit_cost        DECIMAL(12,2)  DEFAULT 0,
  variance_value   DECIMAL(15,2)  DEFAULT 0,
  reason           TEXT,
  counted_by       INT,
  counted_at       DATETIME,
  FOREIGN KEY (stock_take_id) REFERENCES tb_stock_take(stock_take_id) ON DELETE CASCADE,
  INDEX idx_std_take    (stock_take_id),
  INDEX idx_std_product (item_product_id)
);

-- ============================================================
-- 8. ສ້າງ tb_stock_alert_config
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_stock_alert_config (
  config_id        INT            PRIMARY KEY AUTO_INCREMENT,
  warehouse_id     INT,
  item_product_id  INT,
  min_quantity     DECIMAL(12,2)  DEFAULT 10,
  reorder_quantity DECIMAL(12,2)  DEFAULT 50,
  is_active        BOOLEAN        DEFAULT TRUE,
  created_at       DATETIME       DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_wh_product (warehouse_id, item_product_id)
);

-- ============================================================
-- 9. Seed movement types ຖ້າຍັງບໍ່ມີ
-- ============================================================
INSERT IGNORE INTO tb_movements_type (movement_type_name, is_positive) VALUES
  ('ນຳເຂົ້າ / Purchase In',  1),
  ('ຂາຍອອກ / Sale Out',      0),
  ('ໂອນອອກ / Transfer Out',  0),
  ('ໂອນເຂົ້າ / Transfer In', 1),
  ('ປັບປຸງ+ / Adjust In',    1),
  ('ປັບປຸງ- / Adjust Out',   0),
  ('ຄືນ / Return In',         1),
  ('ຄືນ Supplier',            0),
  ('ເສຍຫາຍ / Damage',        0),
  ('ໝົດອາຍຸ / Expired',      0),
  ('ນັບສະຕັອກ / Count',      1);
