import { Op, fn, col } from "sequelize";
import db from "../models/index.js";
import { getIo } from "../sockets/socket.server.js";
import { EVENTS, ROOMS } from "../sockets/events.js";

const {
  CashFloat, Employee, SaleItem, PaymentType, PaymentStatus,
  CashDenomination, CashCount, CashTransaction, TopupRequest, CashDrop,
  CashAlertConfig, CashAlertLog,
} = db;

// ── Emit helper (fire-and-forget) ──────────────────────────────
const emit = (event, payload) => {
  try {
    const io = getIo();
    if (io) io.to(ROOMS.ADMIN).emit(event, payload);
  } catch { /* ຢ່າ crash */ }
};

// ── Telegram helper ────────────────────────────────────────────
const tgSend = async (msg) => {
  try {
    const { default: TelegramBot } = await import("node-telegram-bot-api");
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (!token || !chatId) return;
    const b = new TelegramBot(token, { polling: false });
    await b.sendMessage(chatId, msg, { parse_mode: "HTML" });
  } catch { /* ຢ່າ crash */ }
};

// ── Trigger alert (log + socket + telegram) ────────────────────
const triggerAlert = async (alertType, message, floatId, config) => {
  await CashAlertLog.create({ float_id: floatId || null, alert_type: alertType, message });

  const eventMap = {
    low: EVENTS.CASH_FLOAT_LOW,
    high: EVENTS.CASH_FLOAT_HIGH,
    topup_pending: EVENTS.CASH_TOPUP_REQUESTED,
    topup_approved: EVENTS.CASH_TOPUP_APPROVED,
    topup_rejected: EVENTS.CASH_TOPUP_REJECTED,
    drop: EVENTS.CASH_DROP,
  };
  if (config?.notify_socket !== 0) emit(eventMap[alertType] || alertType, { message, float_id: floatId });
  if (config?.notify_telegram !== 0) tgSend(message).catch(() => {});
};

const employeeInclude = {
  model: Employee,
  as: "employee",
  attributes: ["employee_id", "first_name", "last_name"],
};

// ============================================
// getOpenFloat — float ທີ່ open ຢູ່ຂອງ employee
// ============================================
export const getOpenFloat = async (employeeId) => {
  return await CashFloat.findOne({
    where: { employee_id: employeeId, status: 1 },
    include: [employeeInclude],
  });
};

// ============================================
// getOpenAnyFloat — float ທີ່ open ຢູ່ (ທຸກຄົນ)
// ============================================
export const getAnyOpenFloat = async () => {
  return await CashFloat.findOne({
    where: { status: 1 },
    include: [employeeInclude],
    order: [["opened_at", "DESC"]],
  });
};

// ============================================
// openFloat — ເປີດ shift ໃໝ່
// ============================================
export const openFloat = async (employeeId, openAmount, note) => {
  const existing = await getOpenFloat(employeeId);
  if (existing) throw { status: 400, message: "ທ່ານມີ shift ທີ່ເປີດຢູ່ແລ້ວ" };

  const newFloat = await CashFloat.create({
    employee_id: employeeId,
    open_amount: openAmount,
    note: note || null,
    status: 1,
    opened_at: new Date(),
  });

  return await CashFloat.findByPk(newFloat.float_id, { include: [employeeInclude] });
};

// ============================================
// closeFloat — ປິດ shift
// ============================================
export const closeFloat = async (floatId, employeeId, closeAmount, note) => {
  const cashFloat = await CashFloat.findByPk(floatId);
  if (!cashFloat) throw { status: 404, message: "ບໍ່ພົບ shift" };
  if (cashFloat.status === 0) throw { status: 400, message: "shift ນີ້ປິດແລ້ວ" };

  // ຄຳນວນ net cash ທີ່ຢູ່ໃນກ່ອງຈິງ:
  // - Cash sale (type=1): ໄດ້ grand_total (ທອນ = cash_receive - grand_total ໄດ້ຄືນ)
  // - Split sale (type=4): ໄດ້ (grand_total - transfer_amount)
  // - Transfer (type=2): ໄດ້ 0
  const sales = await SaleItem.findAll({
    where: { float_id: floatId, payment_status_id: 1 },
    attributes: ["payment_type_id", "grand_total_price", "transfer_amount", "cash_receive"],
  });

  let netCashIn  = 0; // ສົດທີ່ຢູ່ໃນກ່ອງ
  let cashSales  = 0;
  let transferSales = 0;
  let totalChange = 0;

  for (const s of sales) {
    const total    = parseFloat(s.grand_total_price || 0);
    const transfer = parseFloat(s.transfer_amount  || 0);
    const received = parseFloat(s.cash_receive     || 0);

    if (s.payment_type_id === 2) {
      // ໂອນລ້ວນ — ບໍ່ມີສົດ
      transferSales += total;
    } else if (s.payment_type_id === 4) {
      // Split: ສ່ວນສົດ = grand_total - transfer_amount
      const cashPortion = total - transfer;
      netCashIn   += cashPortion;
      cashSales   += cashPortion;
      transferSales += transfer;
      const change = Math.max(0, received - cashPortion);
      totalChange += change;
    } else {
      // Cash ລ້ວນ: ໄດ້ grand_total, ທອນ = received - total
      netCashIn   += total;
      cashSales   += total;
      const change = Math.max(0, received - total);
      totalChange += change;
    }
  }

  const txnIn  = await CashTransaction.sum("amount", { where: { float_id: floatId, txn_type: "in"  } }) || 0;
  const txnOut = await CashTransaction.sum("amount", { where: { float_id: floatId, txn_type: "out" } }) || 0;
  const drops  = await CashDrop.sum("amount",        { where: { float_id: floatId } }) || 0;

  const expectedAmount = parseFloat(cashFloat.open_amount) + netCashIn
    + parseFloat(txnIn) - parseFloat(txnOut) - parseFloat(drops);
  const difference = parseFloat(closeAmount) - expectedAmount;

  await CashFloat.update(
    {
      close_amount:    closeAmount,
      expected_amount: expectedAmount,
      difference,
      note: note || cashFloat.note,
      status: 0,
      closed_at: new Date(),
      closed_by: employeeId,
      // snapshot ສຳລັບ audit
      cash_sales_total:    cashSales,
      transfer_sales_total: transferSales,
      total_change_given:  totalChange,
    },
    { where: { float_id: floatId } }
  );

  return await getFloatById(floatId);
};

// ============================================
// getFloatById
// ============================================
export const getFloatById = async (floatId) => {
  return await CashFloat.findByPk(floatId, {
    include: [
      employeeInclude,
      {
        model: SaleItem,
        as: "sales",
        attributes: [
          "sale_item_id",
          "sale_bill_number",
          "grand_total_price",
          "cash_receive",
          "transfer_amount",
          "payment_type_id",
          "payment_status_id",
          "add_date",
        ],
        include: [
          { model: PaymentType, as: "paymentType", attributes: ["payment_type_id", "payment_type_name"] },
        ],
      },
    ],
  });
};

// ============================================
// listFloats — ລາຍການ shifts
// ============================================
export const listFloats = async ({ limit, offset, status, employee_id, date_from, date_to }) => {
  const where = {};
  if (status !== undefined && status !== null) where.status = status;
  if (employee_id) where.employee_id = employee_id;

  if (date_from || date_to) {
    where.opened_at = {};
    if (date_from) where.opened_at[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.opened_at[Op.lte] = end;
    }
  }

  return await CashFloat.findAndCountAll({
    where,
    limit,
    offset,
    order: [["opened_at", "DESC"]],
    include: [employeeInclude],
    distinct: true,
  });
};

// ============================================
// getFloatSummary — ລາຍງານ shift
// ============================================
export const getFloatSummary = async (floatId) => {
  const cashFloat = await getFloatById(floatId);
  if (!cashFloat) throw { status: 404, message: "ບໍ່ພົບ shift" };

  const sales = cashFloat.sales || [];

  let totalSales    = 0;
  let cashSales     = 0;
  let transferSales = 0;
  let totalChange   = 0;
  let netCashIn     = 0;

  for (const s of sales) {
    const total    = parseFloat(s.grand_total_price || 0);
    const transfer = parseFloat(s.transfer_amount  || 0);
    const received = parseFloat(s.cash_receive     || 0);

    totalSales += total;

    if (s.payment_type_id === 2) {
      transferSales += total;
    } else if (s.payment_type_id === 4) {
      const cashPortion = total - transfer;
      cashSales     += cashPortion;
      transferSales += transfer;
      netCashIn     += cashPortion;
      totalChange   += Math.max(0, received - cashPortion);
    } else {
      cashSales += total;
      netCashIn += total;
      totalChange += Math.max(0, received - total);
    }
  }

  const openAmount    = parseFloat(cashFloat.open_amount || 0);
  const expectedCash  = openAmount + netCashIn;

  return {
    ...cashFloat.toJSON(),
    summary: {
      total_bills:          sales.length,
      total_sales:          totalSales,
      cash_sales:           cashSales,
      transfer_sales:       transferSales,
      total_change_given:   totalChange,
      net_cash_in:          netCashIn,
      open_amount:          openAmount,
      expected_cash:        expectedCash,
      close_amount:         parseFloat(cashFloat.close_amount || 0),
      difference:           parseFloat(cashFloat.difference   || 0),
    },
  };
};

// ============================================
// LEVEL 3: Denomination master
// ============================================
export const getDenominations = async () => {
  return await CashDenomination.findAll({ order: [["sort_order", "ASC"]] });
};

// ============================================
// LEVEL 3: Save denomination counts (open/close)
// ============================================
export const saveCashCount = async (floatId, countType, counts) => {
  const cashFloat = await CashFloat.findByPk(floatId);
  if (!cashFloat) throw { status: 404, message: "ບໍ່ພົບ shift" };

  // Remove old counts for this float + type
  await CashCount.destroy({ where: { float_id: floatId, count_type: countType } });

  const rows = [];
  for (const c of counts) {
    const denom = await CashDenomination.findByPk(c.denomination_id);
    if (!denom) continue;
    const qty = parseInt(c.quantity) || 0;
    rows.push(
      await CashCount.create({
        float_id: floatId,
        denomination_id: c.denomination_id,
        quantity: qty,
        subtotal: qty * denom.amount,
        count_type: countType,
      })
    );
  }
  return rows;
};

export const getCashCounts = async (floatId, countType) => {
  const where = { float_id: floatId };
  if (countType) where.count_type = countType;
  return await CashCount.findAll({
    where,
    include: [{ model: CashDenomination, as: "denomination" }],
    order: [[{ model: CashDenomination, as: "denomination" }, "sort_order", "ASC"]],
  });
};

// ============================================
// LEVEL 3: Cash transactions (in/out)
// ============================================
export const addTransaction = async (floatId, employeeId, { txn_type, amount, reason, reference_type, reference_id }) => {
  if (!["in", "out"].includes(txn_type)) throw { status: 400, message: "txn_type ຕ້ອງເປັນ in ຫຼື out" };
  const cashFloat = await CashFloat.findByPk(floatId);
  if (!cashFloat) throw { status: 404, message: "ບໍ່ພົບ shift" };
  if (cashFloat.status === 0) throw { status: 400, message: "shift ປິດແລ້ວ" };

  const txn = await CashTransaction.create({
    float_id: floatId,
    txn_type,
    amount: parseFloat(amount),
    reason: reason || null,
    reference_type: reference_type || null,
    reference_id: reference_id || null,
    performed_by: employeeId,
  });

  // Check alert thresholds
  const config = await CashAlertConfig.findOne({ where: { branch_id: cashFloat.branch_id || 1 } });
  if (config) {
    const balance = await computeCurrentBalance(floatId);
    const label = txn_type === "out" ? "ອອກ" : "ເຂົ້າ";
    if (balance <= parseFloat(config.min_amount)) {
      triggerAlert("low", `⚠️ ເງິນໃນ drawer ຕ່ຳ! ຍອດປັດຈຸບັນ: ${balance.toLocaleString()} ກີບ (shift #${floatId})`, floatId, config);
    } else if (balance >= parseFloat(config.max_amount)) {
      triggerAlert("high", `⚠️ ເງິນໃນ drawer ສູງ! ຍອດ: ${balance.toLocaleString()} ກີບ (shift #${floatId})`, floatId, config);
    }
  }

  return await CashTransaction.findByPk(txn.txn_id, {
    include: [{ model: Employee, as: "performer", attributes: ["employee_id", "first_name", "last_name"] }],
  });
};

export const getTransactions = async (floatId) => {
  return await CashTransaction.findAll({
    where: { float_id: floatId },
    include: [{ model: Employee, as: "performer", attributes: ["employee_id", "first_name", "last_name"] }],
    order: [["created_at", "DESC"]],
  });
};

// ── helper: compute running balance for a shift ───────────────
export const computeCurrentBalance = async (floatId) => {
  const cashFloat = await CashFloat.findByPk(floatId);
  if (!cashFloat) return 0;

  const salesCash = await SaleItem.sum("cash_receive", { where: { float_id: floatId, payment_status_id: 1 } });
  const txnIn     = await CashTransaction.sum("amount",  { where: { float_id: floatId, txn_type: "in" } });
  const txnOut    = await CashTransaction.sum("amount",  { where: { float_id: floatId, txn_type: "out" } });
  const drops     = await CashDrop.sum("amount",         { where: { float_id: floatId } });

  return (
    parseFloat(cashFloat.open_amount || 0) +
    parseFloat(salesCash || 0) +
    parseFloat(txnIn || 0) -
    parseFloat(txnOut || 0) -
    parseFloat(drops || 0)
  );
};

// ============================================
// LEVEL 3: Top-up requests
// ============================================
export const requestTopup = async (floatId, employeeId, { requested_amount, reason }) => {
  const cashFloat = await CashFloat.findByPk(floatId);
  if (!cashFloat) throw { status: 404, message: "ບໍ່ພົບ shift" };
  if (cashFloat.status === 0) throw { status: 400, message: "shift ປິດແລ້ວ" };

  const req = await TopupRequest.create({
    float_id: floatId,
    requested_by: employeeId,
    requested_amount: parseFloat(requested_amount),
    reason: reason || null,
  });

  const config = await CashAlertConfig.findOne({ where: { branch_id: cashFloat.branch_id || 1 } });
  const emp = await Employee.findByPk(employeeId, { attributes: ["first_name", "last_name"] });
  triggerAlert(
    "topup_pending",
    `💰 ຄຳຂໍ Top-up ໃໝ່\nຈາກ: ${emp?.first_name} ${emp?.last_name}\nຈຳນວນ: ${parseFloat(requested_amount).toLocaleString()} ກີບ\nເຫດຜົນ: ${reason || "-"}`,
    floatId,
    config || {}
  );

  return await TopupRequest.findByPk(req.topup_id, {
    include: [{ model: Employee, as: "requester", attributes: ["employee_id", "first_name", "last_name"] }],
  });
};

export const approveTopup = async (topupId, managerId, { approved_amount, note } = {}) => {
  const req = await TopupRequest.findByPk(topupId, {
    include: [{ model: Employee, as: "requester", attributes: ["first_name", "last_name"] }],
  });
  if (!req) throw { status: 404, message: "ບໍ່ພົບຄຳຂໍ" };
  if (req.status !== "pending") throw { status: 400, message: "ຄຳຂໍຖືກດຳເນີນການແລ້ວ" };

  const amount = parseFloat(approved_amount || req.requested_amount);
  await req.update({ status: "approved", approved_by: managerId, approved_amount: amount, note: note || null, updated_at: new Date() });

  // Auto-add cash transaction IN
  await addTransaction(req.float_id, managerId, {
    txn_type: "in",
    amount,
    reason: `Top-up ອະນຸມັດ (ຄຳຂໍ #${topupId})`,
    reference_type: "topup",
    reference_id: topupId,
  });

  const cashFloat = await CashFloat.findByPk(req.float_id);
  const config = await CashAlertConfig.findOne({ where: { branch_id: cashFloat?.branch_id || 1 } });
  triggerAlert(
    "topup_approved",
    `✅ Top-up ຖືກອະນຸມັດ\nຈຳນວນ: ${amount.toLocaleString()} ກີບ\nຂອງ: ${req.requester?.first_name} ${req.requester?.last_name}`,
    req.float_id,
    config || {}
  );

  return await TopupRequest.findByPk(topupId, {
    include: [
      { model: Employee, as: "requester", attributes: ["employee_id", "first_name", "last_name"] },
      { model: Employee, as: "approver", attributes: ["employee_id", "first_name", "last_name"] },
    ],
  });
};

export const rejectTopup = async (topupId, managerId, { note } = {}) => {
  const req = await TopupRequest.findByPk(topupId, {
    include: [{ model: Employee, as: "requester", attributes: ["first_name", "last_name"] }],
  });
  if (!req) throw { status: 404, message: "ບໍ່ພົບຄຳຂໍ" };
  if (req.status !== "pending") throw { status: 400, message: "ຄຳຂໍຖືກດຳເນີນການແລ້ວ" };

  await req.update({ status: "rejected", approved_by: managerId, note: note || null, updated_at: new Date() });

  const cashFloat = await CashFloat.findByPk(req.float_id);
  const config = await CashAlertConfig.findOne({ where: { branch_id: cashFloat?.branch_id || 1 } });
  triggerAlert(
    "topup_rejected",
    `❌ Top-up ຖືກປະຕິເສດ\nຂອງ: ${req.requester?.first_name} ${req.requester?.last_name}\nໝາຍເຫດ: ${note || "-"}`,
    req.float_id,
    config || {}
  );

  return req;
};

export const listTopupRequests = async ({ float_id, status, limit = 20, offset = 0 } = {}) => {
  const where = {};
  if (float_id) where.float_id = float_id;
  if (status) where.status = status;

  return await TopupRequest.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["created_at", "DESC"]],
    include: [
      { model: Employee, as: "requester", attributes: ["employee_id", "first_name", "last_name"] },
      { model: Employee, as: "approver",  attributes: ["employee_id", "first_name", "last_name"] },
    ],
    distinct: true,
  });
};

// ============================================
// LEVEL 3: Cash drops
// ============================================
export const recordDrop = async (floatId, employeeId, { amount, reason }) => {
  const cashFloat = await CashFloat.findByPk(floatId);
  if (!cashFloat) throw { status: 404, message: "ບໍ່ພົບ shift" };
  if (cashFloat.status === 0) throw { status: 400, message: "shift ປິດແລ້ວ" };

  const balance = await computeCurrentBalance(floatId);
  const dropAmt = parseFloat(amount);
  if (dropAmt > balance) throw { status: 400, message: `ຈຳນວນ drop (${dropAmt.toLocaleString()}) ເກີນຍອດໃນ drawer (${balance.toLocaleString()})` };

  const drop = await CashDrop.create({
    float_id: floatId,
    performed_by: employeeId,
    amount: dropAmt,
    reason: reason || null,
  });

  const config = await CashAlertConfig.findOne({ where: { branch_id: cashFloat.branch_id || 1 } });
  triggerAlert(
    "drop",
    `🏦 Drop ເງິນ\nຈຳນວນ: ${dropAmt.toLocaleString()} ກີບ\nshift #${floatId}\nເຫດຜົນ: ${reason || "-"}`,
    floatId,
    config || {}
  );

  return await CashDrop.findByPk(drop.drop_id, {
    include: [{ model: Employee, as: "performer", attributes: ["employee_id", "first_name", "last_name"] }],
  });
};

export const getDrops = async (floatId) => {
  return await CashDrop.findAll({
    where: { float_id: floatId },
    include: [{ model: Employee, as: "performer", attributes: ["employee_id", "first_name", "last_name"] }],
    order: [["created_at", "DESC"]],
  });
};

// ============================================
// LEVEL 3: Alert config
// ============================================
export const getAlertConfig = async (branchId = 1) => {
  let config = await CashAlertConfig.findOne({ where: { branch_id: branchId } });
  if (!config) {
    config = await CashAlertConfig.create({ branch_id: branchId });
  }
  return config;
};

export const saveAlertConfig = async (branchId = 1, data, employeeId) => {
  const [config] = await CashAlertConfig.upsert({
    branch_id: branchId,
    min_amount: data.min_amount,
    max_amount: data.max_amount,
    topup_threshold: data.topup_threshold,
    notify_telegram: data.notify_telegram ?? 1,
    notify_socket: data.notify_socket ?? 1,
    updated_at: new Date(),
    updated_by: employeeId,
  });
  return config;
};

// ============================================
// LEVEL 3: Alert log
// ============================================
export const getAlertLogs = async ({ float_id, alert_type, limit = 50, offset = 0 } = {}) => {
  const where = {};
  if (float_id) where.float_id = float_id;
  if (alert_type) where.alert_type = alert_type;

  return await CashAlertLog.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["triggered_at", "DESC"]],
    distinct: true,
  });
};

export const acknowledgeAlert = async (alertId, employeeId) => {
  const log = await CashAlertLog.findByPk(alertId);
  if (!log) throw { status: 404, message: "ບໍ່ພົບ alert" };
  await log.update({ acknowledged_at: new Date(), acknowledged_by: employeeId });
  return log;
};

// ============================================
// LEVEL 3: Current balance
// ============================================
export const getCurrentBalance = async (floatId) => {
  const balance = await computeCurrentBalance(floatId);
  const config = await CashAlertConfig.findOne();
  return {
    float_id: floatId,
    balance,
    min_amount: config ? parseFloat(config.min_amount) : 100000,
    max_amount: config ? parseFloat(config.max_amount) : 5000000,
    topup_threshold: config ? parseFloat(config.topup_threshold) : 200000,
    is_low: config ? balance <= parseFloat(config.min_amount) : false,
    is_high: config ? balance >= parseFloat(config.max_amount) : false,
    needs_topup: config ? balance <= parseFloat(config.topup_threshold) : false,
  };
};
