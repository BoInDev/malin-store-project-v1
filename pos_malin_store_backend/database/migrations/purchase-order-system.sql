-- ============================================================
-- Purchase Order System — Migration
-- ວັນທີ: 2026-05-17
-- ============================================================

-- ============================================================
-- 1. ALTER tb_purchase (ເພີ່ມ fields ໃໝ່)
-- ============================================================
ALTER TABLE tb_purchase
  ADD COLUMN IF NOT EXISTS supplier_id        INT             AFTER purchase_id,
  ADD COLUMN IF NOT EXISTS po_number          VARCHAR(50)     AFTER supplier_id,
  ADD COLUMN IF NOT EXISTS warehouse_id       INT             AFTER po_number,
  ADD COLUMN IF NOT EXISTS branch_id          INT             AFTER warehouse_id,
  ADD COLUMN IF NOT EXISTS status             VARCHAR(20)     NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS order_date         DATE,
  ADD COLUMN IF NOT EXISTS expected_date      DATE,
  ADD COLUMN IF NOT EXISTS actual_date        DATE,
  ADD COLUMN IF NOT EXISTS sub_total          DECIMAL(15,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount    DECIMAL(12,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_percent   DECIMAL(5,2)    DEFAULT 0,
  ADD COLUMN IF NOT EXISTS vat_percent        DECIMAL(5,2)    DEFAULT 0,
  ADD COLUMN IF NOT EXISTS vat_amount         DECIMAL(12,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS grand_total        DECIMAL(15,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paid_amount        DECIMAL(15,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS balance            DECIMAL(15,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS payment_status     VARCHAR(10)     DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS payment_method     VARCHAR(50),
  ADD COLUMN IF NOT EXISTS payment_note       TEXT,
  ADD COLUMN IF NOT EXISTS currency_code      VARCHAR(3)      DEFAULT 'LAK',
  ADD COLUMN IF NOT EXISTS exchange_rate      DECIMAL(10,4)   DEFAULT 1,
  ADD COLUMN IF NOT EXISTS notes              TEXT,
  ADD COLUMN IF NOT EXISTS terms              TEXT,
  ADD COLUMN IF NOT EXISTS reference_no       VARCHAR(100),
  ADD COLUMN IF NOT EXISTS approved_by        INT,
  ADD COLUMN IF NOT EXISTS approved_at        DATETIME,
  ADD COLUMN IF NOT EXISTS cancelled_by       INT,
  ADD COLUMN IF NOT EXISTS cancelled_at       DATETIME,
  ADD COLUMN IF NOT EXISTS cancelled_reason   TEXT,
  ADD COLUMN IF NOT EXISTS closed_by          INT,
  ADD COLUMN IF NOT EXISTS closed_at          DATETIME,
  ADD COLUMN IF NOT EXISTS created_at         DATETIME        DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS updated_at         DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE tb_purchase
  ADD INDEX IF NOT EXISTS idx_po_status   (status),
  ADD INDEX IF NOT EXISTS idx_po_supplier (supplier_id),
  ADD INDEX IF NOT EXISTS idx_po_date     (order_date);

-- ============================================================
-- 2. ALTER tb_purchase_detail (ເພີ່ມ fields ໃໝ່)
-- ============================================================
ALTER TABLE tb_purchase_detail
  ADD COLUMN IF NOT EXISTS quantity_ordered   DECIMAL(12,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS quantity_received  DECIMAL(12,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS unit_cost          DECIMAL(12,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount    DECIMAL(12,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_price        DECIMAL(15,2)   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS expiry_date        DATE,
  ADD COLUMN IF NOT EXISTS production_date    DATE,
  ADD COLUMN IF NOT EXISTS batch_number       VARCHAR(50),
  ADD COLUMN IF NOT EXISTS notes              TEXT;

-- ============================================================
-- 3. ສ້າງ tb_purchase_receipt (GRN — Goods Received Note)
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_purchase_receipt (
  receipt_id      INT           PRIMARY KEY AUTO_INCREMENT,
  po_id           INT           NOT NULL,
  grn_number      VARCHAR(50)   UNIQUE NOT NULL,
  received_date   DATE          NOT NULL,
  received_by     INT           NOT NULL,
  warehouse_id    INT           NOT NULL,
  total_items     INT           DEFAULT 0,
  notes           TEXT,
  is_partial      TINYINT(1)    DEFAULT 0,
  created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_grn_po   (po_id),
  INDEX idx_grn_date (received_date),
  FOREIGN KEY (po_id) REFERENCES tb_purchase(purchase_id) ON DELETE CASCADE
);

-- ============================================================
-- 4. ສ້າງ tb_purchase_receipt_detail
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_purchase_receipt_detail (
  receipt_detail_id INT           PRIMARY KEY AUTO_INCREMENT,
  receipt_id        INT           NOT NULL,
  po_detail_id      INT           NOT NULL,
  item_product_id   INT           NOT NULL,
  quantity_received DECIMAL(12,2) NOT NULL,
  unit_cost         DECIMAL(12,2) DEFAULT 0,
  expiry_date       DATE,
  production_date   DATE,
  batch_number      VARCHAR(50),
  notes             TEXT,
  FOREIGN KEY (receipt_id) REFERENCES tb_purchase_receipt(receipt_id) ON DELETE CASCADE,
  INDEX idx_rcd_receipt  (receipt_id),
  INDEX idx_rcd_podetail (po_detail_id)
);

-- ============================================================
-- 5. ສ້າງ tb_purchase_payment
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_purchase_payment (
  payment_id      INT           PRIMARY KEY AUTO_INCREMENT,
  po_id           INT           NOT NULL,
  amount          DECIMAL(15,2) NOT NULL,
  payment_date    DATE          NOT NULL,
  payment_method  VARCHAR(50),
  reference_no    VARCHAR(100),
  notes           TEXT,
  paid_by         INT,
  created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (po_id) REFERENCES tb_purchase(purchase_id) ON DELETE CASCADE,
  INDEX idx_pay_po (po_id)
);

-- ============================================================
-- 6. ສ້າງ tb_purchase_status_log (Audit trail)
-- ============================================================
CREATE TABLE IF NOT EXISTS tb_purchase_status_log (
  log_id        INT           PRIMARY KEY AUTO_INCREMENT,
  po_id         INT           NOT NULL,
  old_status    VARCHAR(20),
  new_status    VARCHAR(20)   NOT NULL,
  changed_by    INT,
  reason        TEXT,
  created_at    DATETIME      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (po_id) REFERENCES tb_purchase(purchase_id) ON DELETE CASCADE,
  INDEX idx_log_po (po_id)
);
