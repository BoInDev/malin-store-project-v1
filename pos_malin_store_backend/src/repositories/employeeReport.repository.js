import { Op, fn, col, literal, where as whereOp } from "sequelize";
import db from "../models/index.js";

const { SaleItem, SaleItemDetail, Employee, CashFloat, ItemProduct, PaymentType } = db;

// ============================================================
// ລາຍງານພະນັກງານຂາຍ
// ============================================================
export const getSalesByEmployee = async ({ date_from, date_to, branch_id, employee_id } = {}) => {
  const conditions = ["s.status_bill_id IS NULL OR s.status_bill_id != 0"];
  const replacements = {};

  if (date_from) { conditions.push("s.add_date >= :date_from"); replacements.date_from = new Date(date_from); }
  if (date_to)   {
    const end = new Date(date_to); end.setHours(23,59,59,999);
    conditions.push("s.add_date <= :date_to"); replacements.date_to = end;
  }
  if (employee_id) { conditions.push("s.add_by = :employee_id"); replacements.employee_id = employee_id; }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const [results] = await db.sequelize.query(`
    SELECT
      e.employee_id,
      CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
      e.image,
      COUNT(s.sale_item_id)                  AS bill_count,
      COALESCE(SUM(s.grand_total_price), 0)  AS total_sales,
      COALESCE(SUM(s.cash_receive), 0)       AS cash_total,
      COALESCE(SUM(s.credit_card), 0)        AS transfer_total,
      COALESCE(AVG(s.grand_total_price), 0)  AS avg_bill,
      COUNT(CASE WHEN s.status_bill_id = 0 THEN 1 END) AS cancelled_count
    FROM tb_sale_item s
    LEFT JOIN tb_employees e ON s.add_by = e.employee_id
    ${whereClause}
    GROUP BY e.employee_id
    ORDER BY total_sales DESC
  `, { replacements });

  const total = results.reduce((acc, r) => ({
    employee_count: acc.employee_count + 1,
    total_bills:    acc.total_bills + parseInt(r.bill_count || 0),
    total_sales:    acc.total_sales + parseFloat(r.total_sales || 0),
    cancelled_count: acc.cancelled_count + parseInt(r.cancelled_count || 0),
  }), { employee_count: 0, total_bills: 0, total_sales: 0, cancelled_count: 0 });

  return { employees: results, summary: total };
};

// ============================================================
// ກະຂອງຂ້ອຍ (My Shift)
// ============================================================
export const getMyShiftSummary = async (employeeId) => {
  const cashFloat = await CashFloat.findOne({
    where: { employee_id: employeeId, status: 1 },
    order: [["float_id", "DESC"]],
  });

  if (!cashFloat) return { float: null, sales_count: 0, total_sales: 0, cash_total: 0, transfer_total: 0, cancelled_count: 0, recent_sales: [], hourly_sales: [] };

  const sales = await SaleItem.findAll({
    where: { float_id: cashFloat.float_id },
    include: [{ model: PaymentType, as: "paymentType" }],
    order: [["sale_item_id", "DESC"]],
  });

  const activeSales = sales.filter((s) => s.status_bill_id !== 0);
  const total_sales    = activeSales.reduce((s, r) => s + parseFloat(r.grand_total_price || 0), 0);
  const cash_total     = activeSales.reduce((s, r) => s + parseFloat(r.cash_receive || 0), 0);
  const transfer_total = activeSales.reduce((s, r) => s + parseFloat(r.credit_card || 0), 0);
  const cancelled_count = sales.filter((s) => s.status_bill_id === 0).length;

  // Hourly breakdown
  const hourlyMap = {};
  for (let h = 0; h < 24; h++) hourlyMap[h] = { hour: h, count: 0, amount: 0 };
  for (const s of activeSales) {
    const h = new Date(s.add_date).getHours();
    hourlyMap[h].count++;
    hourlyMap[h].amount += parseFloat(s.grand_total_price || 0);
  }

  return {
    float: cashFloat,
    sales_count:    activeSales.length,
    total_sales,
    cash_total,
    transfer_total,
    cancelled_count,
    recent_sales: sales.slice(0, 10),
    hourly_sales: Object.values(hourlyMap),
  };
};

// ============================================================
// ປະຫວັດການຂາຍຂອງພະນັກງານ
// ============================================================
export const getEmployeeSalesHistory = async (employeeId, { limit = 20, offset = 0, date_from, date_to } = {}) => {
  const where = { add_by: employeeId };
  if (date_from || date_to) {
    where.add_date = {};
    if (date_from) where.add_date[Op.gte] = new Date(date_from);
    if (date_to) { const e = new Date(date_to); e.setHours(23,59,59,999); where.add_date[Op.lte] = e; }
  }
  return SaleItem.findAndCountAll({
    where, limit, offset,
    include: [{ model: PaymentType, as: "paymentType" }],
    order: [["sale_item_id", "DESC"]],
    distinct: true,
  });
};

// ============================================================
// Leaderboard
// ============================================================
export const getSalesLeaderboard = async ({ period = "today", branch_id, limit = 10 } = {}) => {
  const now = new Date();
  let date_from;
  if (period === "today") {
    date_from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (period === "week") {
    const day = now.getDay();
    date_from = new Date(now); date_from.setDate(now.getDate() - day);
  } else {
    date_from = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return getSalesByEmployee({ date_from, date_to: now, branch_id });
};

// ============================================================
// Daily summary
// ============================================================
export const getDailySummary = async ({ date } = {}) => {
  const day   = date ? new Date(date) : new Date();
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const end   = new Date(start); end.setHours(23,59,59,999);

  const [summary] = await db.sequelize.query(`
    SELECT
      COUNT(sale_item_id)           AS total_bills,
      COALESCE(SUM(grand_total_price),0) AS total_sales,
      COALESCE(SUM(cash_receive),0)      AS cash_total,
      COALESCE(SUM(credit_card),0)       AS transfer_total,
      COUNT(CASE WHEN status_bill_id = 0 THEN 1 END) AS cancelled
    FROM tb_sale_item
    WHERE add_date BETWEEN :start AND :end
  `, { replacements: { start, end } });

  const byEmployee = await getSalesByEmployee({ date_from: start, date_to: end });

  const [hourly] = await db.sequelize.query(`
    SELECT HOUR(add_date) AS hour,
           COUNT(*) AS count,
           COALESCE(SUM(grand_total_price),0) AS amount
    FROM tb_sale_item
    WHERE add_date BETWEEN :start AND :end
      AND (status_bill_id IS NULL OR status_bill_id != 0)
    GROUP BY HOUR(add_date)
    ORDER BY hour
  `, { replacements: { start, end } });

  return { summary: summary[0], by_employee: byEmployee.employees, hourly };
};
