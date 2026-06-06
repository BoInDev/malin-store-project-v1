-- ============================================================
-- Pricing + Expiry + Promotion System Migration
-- ============================================================

-- 1. ALTER tb_warehouse_stock — Batch tracking
ALTER TABLE tb_warehouse_stock
  ADD COLUMN IF NOT EXISTS batch_number VARCHAR(50),
  ADD COLUMN IF NOT EXISTS batch_cost DECIMAL(12,2),
  ADD COLUMN IF NOT EXISTS expiry_status ENUM('ok','watch','warning','urgent','critical','last_chance','expired') DEFAULT 'ok';

-- 2. Customer Groups
CREATE TABLE IF NOT EXISTS tb_customer_group (
  group_id         INT PRIMARY KEY AUTO_INCREMENT,
  group_name       VARCHAR(100) NOT NULL,
  group_code       VARCHAR(20) UNIQUE NOT NULL,
  group_color      VARCHAR(20) DEFAULT '#3C50E0',
  min_order_amount DECIMAL(15,2) DEFAULT 0,
  min_points       INT DEFAULT 0,
  discount_percent DECIMAL(5,2) DEFAULT 0,
  description      TEXT,
  is_active        BOOLEAN DEFAULT TRUE,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO tb_customer_group
  (group_id, group_name, group_code, group_color, discount_percent) VALUES
  (1, 'ລູກຄ້າທົ່ວໄປ', 'walkin',    '#6B7280', 0),
  (2, 'ຂາຍສົ່ງ',      'wholesale', '#3C50E0', 5),
  (3, 'VIP',          'vip',       '#F59E0B', 10),
  (4, 'ພາຣດເນີ',      'partner',   '#10B981', 15);

-- Add group_id to customers
ALTER TABLE tb_customers
  ADD COLUMN IF NOT EXISTS group_id INT DEFAULT 1;

-- 3. Customer Group Prices
CREATE TABLE IF NOT EXISTS tb_customer_group_price (
  price_id          INT PRIMARY KEY AUTO_INCREMENT,
  item_product_id   INT NOT NULL,
  group_id          INT NOT NULL,
  selling_price     DECIMAL(12,2) NOT NULL,
  is_active         BOOLEAN DEFAULT TRUE,
  created_by        INT,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_product_group (item_product_id, group_id),
  INDEX idx_product (item_product_id),
  FOREIGN KEY (group_id) REFERENCES tb_customer_group(group_id)
);

-- 4. Quantity Break Prices
CREATE TABLE IF NOT EXISTS tb_quantity_price (
  qty_price_id      INT PRIMARY KEY AUTO_INCREMENT,
  item_product_id   INT NOT NULL,
  min_qty           DECIMAL(12,2) NOT NULL,
  max_qty           DECIMAL(12,2),
  selling_price     DECIMAL(12,2) NOT NULL,
  is_active         BOOLEAN DEFAULT TRUE,
  created_by        INT,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product (item_product_id)
);

-- 5. Promotions
CREATE TABLE IF NOT EXISTS tb_promotion (
  promo_id       INT PRIMARY KEY AUTO_INCREMENT,
  promo_name     VARCHAR(200) NOT NULL,
  promo_code     VARCHAR(50) UNIQUE,
  promo_type     ENUM('percent','fixed','bogo') DEFAULT 'percent',
  discount_value DECIMAL(12,2) NOT NULL DEFAULT 0,
  min_qty        INT DEFAULT 1,
  min_amount     DECIMAL(15,2) DEFAULT 0,
  max_discount   DECIMAL(12,2),
  buy_qty        INT,
  get_qty        INT,
  start_date     DATETIME NOT NULL,
  end_date       DATETIME NOT NULL,
  is_active      BOOLEAN DEFAULT TRUE,
  apply_to       ENUM('all','category','product') DEFAULT 'all',
  branch_id      INT,
  usage_limit    INT,
  usage_count    INT DEFAULT 0,
  promo_source   ENUM('manual','expiry_auto') DEFAULT 'manual',
  expiry_rule_id INT,
  priority       INT DEFAULT 0,
  created_by     INT,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (is_active, start_date, end_date),
  INDEX idx_source (promo_source)
);

CREATE TABLE IF NOT EXISTS tb_promotion_items (
  item_id                  INT PRIMARY KEY AUTO_INCREMENT,
  promo_id                 INT NOT NULL,
  item_product_id          INT,
  item_product_category_id INT,
  FOREIGN KEY (promo_id) REFERENCES tb_promotion(promo_id) ON DELETE CASCADE,
  INDEX idx_promo (promo_id)
);

-- 6. Expiry Discount Rules
CREATE TABLE IF NOT EXISTS tb_expiry_discount_rule (
  rule_id        INT PRIMARY KEY AUTO_INCREMENT,
  rule_name      VARCHAR(100) NOT NULL,
  days_before    INT NOT NULL,
  discount_type  ENUM('percent','fixed') DEFAULT 'percent',
  discount_value DECIMAL(12,2) NOT NULL,
  auto_apply     BOOLEAN DEFAULT TRUE,
  notify_admin   BOOLEAN DEFAULT TRUE,
  status_label   VARCHAR(50),
  status_color   VARCHAR(20),
  is_active      BOOLEAN DEFAULT TRUE,
  sort_order     INT DEFAULT 0
);

INSERT IGNORE INTO tb_expiry_discount_rule
  (rule_id, rule_name, days_before, discount_value, auto_apply, status_label, status_color, sort_order) VALUES
  (1, 'Watch',       90,  0,  FALSE, 'ສັງເກດ',          '#6B7280', 1),
  (2, 'Warning',     60,  10, TRUE,  'ເຕືອນ',            '#F59E0B', 2),
  (3, 'Urgent',      30,  20, TRUE,  'ດ່ວນ',             '#F97316', 3),
  (4, 'Critical',    14,  40, TRUE,  'ວິກິດ',            '#EF4444', 4),
  (5, 'Last Chance',  7,  50, TRUE,  'ໂອກາດສຸດທ້າຍ',    '#DC2626', 5);

-- 7. Price History
CREATE TABLE IF NOT EXISTS tb_price_history (
  history_id        INT PRIMARY KEY AUTO_INCREMENT,
  item_product_id   INT NOT NULL,
  price_type        VARCHAR(50),
  old_price         DECIMAL(12,2),
  new_price         DECIMAL(12,2),
  change_reason     TEXT,
  changed_by        INT,
  changed_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product (item_product_id),
  INDEX idx_date (changed_at)
);

-- 8. Expiry Action Log
CREATE TABLE IF NOT EXISTS tb_expiry_action_log (
  log_id          INT PRIMARY KEY AUTO_INCREMENT,
  item_product_id INT NOT NULL,
  batch_number    VARCHAR(50),
  warehouse_id    INT,
  expiry_date     DATE,
  action_type     ENUM('discount_applied','promo_created','write_off','returned_supplier','status_changed'),
  old_status      VARCHAR(50),
  new_status      VARCHAR(50),
  quantity        DECIMAL(12,2),
  promo_id        INT,
  performed_by    INT,
  notes           TEXT,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product (item_product_id),
  INDEX idx_date (created_at)
);
