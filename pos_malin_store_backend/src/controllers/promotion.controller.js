import * as promoRepo from "../repositories/promotion.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";

export const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, filter, promo_source } = req.query;
    const result = await promoRepo.getPromotions({ page: parseInt(page), limit: parseInt(limit), filter, promo_source });
    return paginationResponse(res, "OK", result.data, result.pagination);
  } catch (e) { next(e); }
};

export const getStats = async (req, res, next) => {
  try {
    const stats = await promoRepo.getStats();
    return successResponse(res, "OK", stats);
  } catch (e) { next(e); }
};

export const getActiveNow = async (req, res, next) => {
  try {
    const data = await promoRepo.getActivePromotionsNow(req.query.branch_id || null);
    return successResponse(res, "OK", data);
  } catch (e) { next(e); }
};

export const getById = async (req, res, next) => {
  try {
    const data = await promoRepo.getPromotionById(parseInt(req.params.id));
    if (!data) return errorResponse(res, "ບໍ່ພົບໂປຣໂມຊັ່ນ", 404);
    return successResponse(res, "OK", data);
  } catch (e) { next(e); }
};

export const create = async (req, res, next) => {
  try {
    const data = await promoRepo.createPromotion(req.body, req.userId);
    return successResponse(res, "ສ້າງໂປຣໂມຊັ່ນສຳເລັດ", data, 201);
  } catch (e) { next(e); }
};

export const update = async (req, res, next) => {
  try {
    const data = await promoRepo.updatePromotion(parseInt(req.params.id), req.body, req.userId);
    return successResponse(res, "ອັບເດດໂປຣໂມຊັ່ນສຳເລັດ", data);
  } catch (e) { next(e); }
};

export const toggle = async (req, res, next) => {
  try {
    const data = await promoRepo.togglePromotion(parseInt(req.params.id));
    return successResponse(res, data.is_active ? "ເປີດໂປຣໂມຊັ່ນແລ້ວ" : "ປິດໂປຣໂມຊັ່ນແລ້ວ", data);
  } catch (e) { next(e); }
};

export const remove = async (req, res, next) => {
  try {
    await promoRepo.deletePromotion(parseInt(req.params.id));
    return successResponse(res, "ລຶບໂປຣໂມຊັ່ນສຳເລັດ");
  } catch (e) { next(e); }
};
