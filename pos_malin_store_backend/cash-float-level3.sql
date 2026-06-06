-- ============================================================
-- Cash Float Level 3 — Migration
-- Run once before restarting the backend
-- ============================================================

-- 1. Denomination master (seed data included)
CREATE TABLE IF NOT EXISTS tb_cash_denomination (
  denomination_id INT PRIMARY KEY AUTO_INCREMENT,
  amount          INT          NOT NULL,
  label           VARCHAR(50)  NOT NULL,
  sort_order      INT          DEFAULT 0
);

INSERT IGNORE INTO tb_cash_denomination (denomination_id, amount, label, sort_order) VALUES
(1, 100000, '100,000', 1),
(2,  50000,  '50,000', 2),
(3,  20000,  '20,000', 3),
(4,  10000,  '10,000', 4),
(5,   5000,   '5,000', 5),
(6,   2000,   '2,000', 6),
(7,   1000,   '1,000', 7);

-- 2. Denomination counts (open & close per shift)
CREATE TABLE IF NOT EXISTS tb_cash_count (
  count_id        INT PRIMARY KEY AUTO_INCREMENT,
  float_id        INT          NOT NULL,
  denomination_id INT          NOT NULL,
  quantity        INT          DEFAULT 0,
  subtotal        DECIMAL(15,2) DEFAULT 0,
  count_type      ENUM('open','close') NOT NULL,
  created_at      DATETIME     DEFAULT NOW(),
  INDEX idx_cf_count_float (float_id),
  INDEX idx_cf_count_denom (denomination_id)
);

-- 3. Cash transactions (cash in / cash out during shift)
CREATE TABLE IF NOT EXISTS tb_cash_transaction (
  txn_id          INT PRIMARY KEY AUTO_INCREMENT,
  float_id        INT           NOT NULL,
  txn_type        ENUM('in','out') NOT NULL,
  amount          DECIMAL(15,2) NOT NULL,
  reason          VARCHAR(255),
  reference_type  VARCHAR(50),   -- 'sale', 'topup', 'drop', 'manual'
  reference_id    INT,
  performed_by    INT           NOT NULL,
  created_at      DATETIME      DEFAULT NOW(),
  INDEX idx_cf_txn_float (float_id)
);

-- 4. Top-up requests (cashier → manager)
CREATE TABLE IF NOT EXISTS tb_topup_request (
  topup_id         INT PRIMARY KEY AUTO_INCREMENT,
  float_id         INT           NOT NULL,
  requested_by     INT           NOT NULL,
  requested_amount DECIMAL(15,2) NOT NULL,
  reason           VARCHAR(255),
  status           ENUM('pending','approved','rejected') DEFAULT 'pending',
  approved_by      INT,
  approved_amount  DECIMAL(15,2),
  note             VARCHAR(500),
  created_at       DATETIME      DEFAULT NOW(),
  updated_at       DATETIME      DEFAULT NOW() ON UPDATE NOW(),
  INDEX idx_topup_float  (float_id),
  INDEX idx_topup_status (status)
);

-- 5. Cash drops (cashier drops excess to safe)
CREATE TABLE IF NOT EXISTS tb_cash_drop (
  drop_id      INT PRIMARY KEY AUTO_INCREMENT,
  float_id     INT           NOT NULL,
  performed_by INT           NOT NULL,
  amount       DECIMAL(15,2) NOT NULL,
  reason       VARCHAR(255),
  created_at   DATETIME      DEFAULT NOW(),
  INDEX idx_drop_float (float_id)
);

-- 6. Alert configuration (per branch)
CREATE TABLE IF NOT EXISTS tb_cash_alert_config (
  config_id         INT PRIMARY KEY AUTO_INCREMENT,
  branch_id         INT           DEFAULT 1,
  min_amount        DECIMAL(15,2) DEFAULT 100000,
  max_amount        DECIMAL(15,2) DEFAULT 5000000,
  topup_threshold   DECIMAL(15,2) DEFAULT 200000,
  notify_telegram   TINYINT(1)    DEFAULT 1,
  notify_socket     TINYINT(1)    DEFAULT 1,
  updated_at        DATETIME      DEFAULT NOW() ON UPDATE NOW(),
  updated_by        INT,
  UNIQUE KEY uq_branch (branch_id)
);

INSERT IGNORE INTO tb_cash_alert_config
  (branch_id, min_amount, max_amount, topup_threshold, notify_telegram, notify_socket)
VALUES (1, 100000, 5000000, 200000, 1, 1);

-- 7. Alert log
CREATE TABLE IF NOT EXISTS tb_cash_alert_log (
  alert_id        INT PRIMARY KEY AUTO_INCREMENT,
  float_id        INT,
  alert_type      ENUM('low','high','topup_pending','topup_approved','topup_rejected','drop') NOT NULL,
  message         VARCHAR(500),
  triggered_at    DATETIME DEFAULT NOW(),
  acknowledged_at DATETIME,
  acknowledged_by INT,
  INDEX idx_alert_float (float_id),
  INDEX idx_alert_type  (alert_type)
);
