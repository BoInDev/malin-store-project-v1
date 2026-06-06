import * as memberRepo from "../repositories/membership.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";

// GET /api/membership/tiers
export const getTiers = async (req, res) => {
  try {
    const tiers = await memberRepo.getAllTiers();
    return successResponse(res, "ດຶງ tiers ສຳເລັດ", tiers);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/membership/settings
export const getPointsSettings = async (req, res) => {
  try {
    const settings = await memberRepo.getPointsSettings();
    return successResponse(res, "ດຶງ points settings ສຳເລັດ", settings);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/membership/search?q=020...
export const searchCustomers = async (req, res) => {
  try {
    const results = await memberRepo.searchCustomers(req.query.q || "");
    return successResponse(res, "ຄົ້ນຫາລູກຄ້າສຳເລັດ", results);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/membership/customers/:id/points-history
export const getPointsHistory = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await memberRepo.getPointsHistory(req.params.id, { page, limit });
    return paginationResponse(res, "ດຶງປະຫວັດ points ສຳເລັດ", result.data, result.pagination);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// POST /api/membership/recalc-tiers (Admin only — manual trigger)
export const recalcTiers = async (req, res) => {
  try {
    const result = await memberRepo.recalcAllTiers();
    return successResponse(res, `ອັບເດດ tier ສຳເລັດ (${result.updated} customers)`, result);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/membership/calc-redeem?points=100
export const calcRedeem = async (req, res) => {
  try {
    const points = parseInt(req.query.points || 0);
    const discount = await memberRepo.calcRedeemDiscount(points);
    return successResponse(res, "ຄຳນວນ redeem ສຳເລັດ", { points, discount });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
