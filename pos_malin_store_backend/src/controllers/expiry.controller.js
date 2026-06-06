import * as expiryRepo from "../repositories/expiry.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";

export const getRules = async (req, res, next) => {
  try {
    const data = await expiryRepo.getExpiryRules();
    return successResponse(res, "OK", data);
  } catch (e) { next(e); }
};

export const saveRule = async (req, res, next) => {
  try {
    const data = await expiryRepo.upsertExpiryRule(req.body);
    return successResponse(res, "ບັນທຶກ rule ສຳເລັດ", data);
  } catch (e) { next(e); }
};

export const deleteRule = async (req, res, next) => {
  try {
    await expiryRepo.deleteExpiryRule(req.params.id);
    return successResponse(res, "ລຶບ rule ສຳເລັດ");
  } catch (e) { next(e); }
};

export const getExpiringProducts = async (req, res, next) => {
  try {
    const { warehouse_id, days_ahead = 90, status } = req.query;
    const data = await expiryRepo.getExpiringProducts({
      warehouseId: warehouse_id ? parseInt(warehouse_id) : undefined,
      daysAhead: parseInt(days_ahead),
      status,
    });
    return successResponse(res, "OK", data);
  } catch (e) { next(e); }
};

export const getSummary = async (req, res, next) => {
  try {
    const data = await expiryRepo.getExpirySummary();
    return successResponse(res, "OK", data);
  } catch (e) { next(e); }
};

export const writeOff = async (req, res, next) => {
  try {
    await expiryRepo.writeOffStock({ ...req.body, userId: req.userId });
    return successResponse(res, "Write-off ສຳເລັດ");
  } catch (e) { next(e); }
};

export const runAutoPromo = async (req, res, next) => {
  try {
    const created = await expiryRepo.autoCreateExpiryPromotions(req.userId);
    return successResponse(res, `ສ້າງໂປຣ ${created.length} ລາຍການ`, created);
  } catch (e) { next(e); }
};

export const getLog = async (req, res, next) => {
  try {
    const { product_id, warehouse_id, page = 1, limit = 20 } = req.query;
    const result = await expiryRepo.getExpiryLog({
      productId: product_id ? parseInt(product_id) : undefined,
      warehouseId: warehouse_id ? parseInt(warehouse_id) : undefined,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    return paginationResponse(res, "OK", result.data, result.pagination);
  } catch (e) { next(e); }
};

export const updateStatuses = async (req, res, next) => {
  try {
    const result = await expiryRepo.updateExpiryStatuses();
    return successResponse(res, "ອັບເດດ status ສຳເລັດ", result);
  } catch (e) { next(e); }
};
