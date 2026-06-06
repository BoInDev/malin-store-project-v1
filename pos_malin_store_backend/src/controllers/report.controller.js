import * as reportRepo from "../repositories/report.repository.js";
import { successResponse, errorResponse } from "../utils/response.util.js";

// GET /api/reports/sales-by-date?from=&to=
export const salesByDate = async (req, res, next) => {
  try {
    const { from: date_from, to: date_to } = req.query;
    const data = await reportRepo.getSalesByDate({ date_from, date_to });
    return successResponse(res, "ລາຍງານຍອດຂາຍຕາມວັນທີ", data);
  } catch (err) { next(err); }
};

// GET /api/reports/top-products?limit=10
export const topProducts = async (req, res, next) => {
  try {
    const limit = req.query.limit || 10;
    const data = await reportRepo.getTopProducts(limit);
    return successResponse(res, "ລາຍງານສິນຄ້າຂາຍດີ", data);
  } catch (err) { next(err); }
};

// GET /api/reports/top-customers?limit=10
export const topCustomers = async (req, res, next) => {
  try {
    const limit = req.query.limit || 10;
    const data = await reportRepo.getTopCustomers(limit);
    return successResponse(res, "ລາຍງານລູກຄ້າທີ່ຊື້ຫຼາຍ", data);
  } catch (err) { next(err); }
};

// GET /api/reports/stock-low?threshold=10
export const stockLow = async (req, res, next) => {
  try {
    const threshold = req.query.threshold || 10;
    const data = await reportRepo.getLowStock(threshold);
    return successResponse(res, "ລາຍງານສິນຄ້າໃກ້ຮອດໝົດສະຕັອກ", data);
  } catch (err) { next(err); }
};

// GET /api/reports/sales-by-payment-type
export const salesByPaymentType = async (req, res, next) => {
  try {
    const data = await reportRepo.getSalesByPaymentType();
    return successResponse(res, "ລາຍງານຍອດຂາຍຕາມປະເພດຊຳລະ", data);
  } catch (err) { next(err); }
};

// GET /api/reports/purchases-summary?from=&to=
export const purchasesSummary = async (req, res, next) => {
  try {
    const { from: date_from, to: date_to } = req.query;
    const data = await reportRepo.getPurchasesSummary({ date_from, date_to });
    return successResponse(res, "ລາຍງານສະຫຼຸບການສັ່ງຊື້", data);
  } catch (err) { next(err); }
};

// GET /api/reports/dashboard
export const dashboard = async (req, res, next) => {
  try {
    const data = await reportRepo.getDashboard();
    return successResponse(res, "ຂໍ້ມູນ Dashboard", data);
  } catch (err) { next(err); }
};
