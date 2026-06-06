-- ============================================
-- Refund System Migration
-- Compatible with existing SaleItem/SaleItemDetail structure
-- ============================================

-- ============================================
-- 1. Refund Header Table
-- ============================================
CREATE TABLE IF NOT EXISTS tb_refund (
  refund_id        INT PRIMARY KEY AUTO_INCREMENT,
  refund_number    VARCHAR(50) UNIQUE NOT NULL,    -- REF-YYYY-XXXX
  sale_item_id     INT NOT NULL,                   -- Link to original sale
  sale_bill_number VARCHAR(50),                    -- Copy from sale for reference

  refund_type      ENUM('full','partial') NOT NULL,
  reason           ENUM('defective','wrong_item','customer_request','other') NOT NULL,
  reason_note      TEXT,

  -- Money amounts
  total_refund     DECIMAL(15,2) NOT NULL,

  -- Refund method
  refund_method    ENUM('cash','transfer','store_credit') DEFAULT 'cash',
  refund_reference VARCHAR(100),                   -- Transfer reference number

  -- Inventory control
  return_to_stock  TINYINT DEFAULT 1,              -- 1=return to stock, 0=don't return (defective)

  -- Customer points deduction
  points_deducted  INT DEFAULT 0,

  -- Cash float link
  float_id         INT,                            -- Link to cash float

  -- Workflow status
  status           ENUM('pending','approved','completed','cancelled') DEFAULT 'completed',

  -- Audit fields
  created_by       INT NOT NULL,
  approved_by      INT,
  approved_at      DATETIME,
  completed_at     DATETIME,
  cancelled_by     INT,
  cancelled_at     DATETIME,
  cancelled_reason TEXT,

  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Indexes
  INDEX idx_sale (sale_item_id),
  INDEX idx_status (status),
  INDEX idx_date (created_at),
  INDEX idx_refund_number (refund_number),
  INDEX idx_created_by (created_by),

  -- Foreign keys
  FOREIGN KEY (sale_item_id) REFERENCES tb_sale_item(sale_item_id),
  FOREIGN KEY (created_by) REFERENCES tb_employees(employee_id),
  FOREIGN KEY (approved_by) REFERENCES tb_employees(employee_id),
  FOREIGN KEY (float_id) REFERENCES tb_cash_float(float_id)
);

-- ============================================
-- 2. Refund Details (items being refunded)
-- ============================================
CREATE TABLE IF NOT EXISTS tb_refund_detail (
  refund_detail_id    INT PRIMARY KEY AUTO_INCREMENT,
  refund_id           INT NOT NULL,
  sale_item_detail_id INT NOT NULL,                -- Link to original sale detail

  item_product_id     INT NOT NULL,                -- Copy from sale detail
  item_pack_type_id   INT,                         -- Copy from sale detail

  -- Quantities
  quantity_original   DECIMAL(12,2) NOT NULL,      -- Original qty in sale
  quantity_refunded   DECIMAL(12,2) NOT NULL,      -- Qty being refunded this time

  -- Prices (from original sale)
  unit_price          DECIMAL(12,2) NOT NULL,      -- Unit price from original sale
  discount_amount     DECIMAL(12,2) DEFAULT 0,     -- Proportional discount amount
  refund_amount       DECIMAL(15,2) NOT NULL,      -- = (unit_price - discount) × qty_refunded

  -- Per-item overrides
  reason_note         TEXT,                        -- Item-specific reason
  return_to_stock     TINYINT DEFAULT 1,           -- Item-level stock return control
  warehouse_id        INT,                         -- Which warehouse to return stock to
  batch_number        VARCHAR(50),                 -- Original batch number if tracked

  -- Indexes
  INDEX idx_refund (refund_id),
  INDEX idx_sale_detail (sale_item_detail_id),
  INDEX idx_product (item_product_id),

  -- Foreign keys
  FOREIGN KEY (refund_id) REFERENCES tb_refund(refund_id) ON DELETE CASCADE,
  FOREIGN KEY (sale_item_detail_id) REFERENCES tb_sale_item_detail(sale_item_detail_id),
  FOREIGN KEY (item_product_id) REFERENCES tb_item_product(item_product_id),
  FOREIGN KEY (warehouse_id) REFERENCES tb_warehouse(warehouse_id)
);

-- ============================================
-- 3. ALTER existing tables to track refunds
-- ============================================

-- Add total_refunded to track cumulative refund amount per sale
ALTER TABLE tb_sale_item
ADD COLUMN IF NOT EXISTS total_refunded DECIMAL(15,2) DEFAULT 0,
ADD INDEX IF NOT EXISTS idx_refund_status (refund_status),
ADD INDEX IF NOT EXISTS idx_total_refunded (total_refunded);

-- Add quantity_refunded to track refunded quantity per item
ALTER TABLE tb_sale_item_detail
ADD COLUMN IF NOT EXISTS quantity_refunded DECIMAL(12,2) DEFAULT 0,
ADD INDEX IF NOT EXISTS idx_quantity_refunded (quantity_refunded);

-- ============================================
-- 4. Settings for refund system
-- ============================================
INSERT IGNORE INTO tb_settings (setting_key, setting_value, setting_description) VALUES
('refund_window_days', '30', 'Number of days after sale when refunds are allowed'),
('refund_requires_approval', '0', 'Whether refunds require admin approval (1=yes, 0=no)'),
('refund_approval_amount', '500000', 'Refund amount threshold requiring approval (LAK)'),
('auto_approve_defective', '1', 'Auto-approve defective item refunds (1=yes, 0=no)');

-- ============================================
-- 5. Add refund page to permission system (tbl_ structure)
-- ============================================

-- Add sub_header for ການຄືນເງິນ under ການຂາຍ (header_title_id=10)
INSERT IGNORE INTO `tbl_sub_header` (`sub_header_id`, `sub_header_name`, `header_title_id`, `icon_code`)
VALUES (28, 'ການຄືນເງິນ', 10, 'RotateCcw');

-- Add page_title for /refunds
INSERT IGNORE INTO `tbl_page_title` (`page_title_id`, `page_title_name`, `page_title_file_name`, `sub_header_id`)
VALUES (28, 'ການຄືນເງິນ', '/refunds', 28);

-- Admin role (role_id=1): ທຸກ permissions
INSERT IGNORE INTO `tbl_role_use_page` (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`)
SELECT 1, 10, 28, 28, action_id, 1
FROM `tbl_permission_action`
WHERE action_key IN ('view', 'create', 'edit', 'delete', 'print', 'approve');

-- Sales staff (role_id=3): view, create, print
INSERT IGNORE INTO `tbl_role_use_page` (`role_id`, `header_title_id`, `sub_header_id`, `page_title_id`, `action_id`, `is_allowed`)
SELECT 3, 10, 28, 28, action_id, 1
FROM `tbl_permission_action`
WHERE action_key IN ('view', 'create', 'print');

-- ============================================
-- 6. Sample data cleanup for testing
-- ============================================

-- Update any existing sales that might have old refund_status values
UPDATE tb_sale_item
SET refund_status = CASE
  WHEN refund_status IS NULL OR refund_status = '' THEN 'none'
  ELSE refund_status
END
WHERE refund_status IS NULL OR refund_status = '' OR refund_status NOT IN ('none', 'partial', 'full');

-- Initialize quantity_refunded for existing sale details
UPDATE tb_sale_item_detail
SET quantity_refunded = 0
WHERE quantity_refunded IS NULL;

-- ============================================
-- 7. Indexes for performance
-- ============================================

-- Compound indexes for common queries
CREATE INDEX IF NOT EXISTS idx_refund_sale_status ON tb_refund (sale_item_id, status);
CREATE INDEX IF NOT EXISTS idx_refund_date_status ON tb_refund (created_at, status);
CREATE INDEX IF NOT EXISTS idx_sale_refund_status ON tb_sale_item (refund_status, add_date);

-- ============================================
-- Migration complete
-- ============================================