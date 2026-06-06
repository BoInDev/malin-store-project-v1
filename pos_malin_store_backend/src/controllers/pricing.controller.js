import * as pricingRepo from "../repositories/pricing.repository.js";
import * as pricingService from "../services/pricing.service.js";
import { successResponse, errorResponse } from "../utils/response.util.js";

export const getProductPricing = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const [base_prices, group_prices, quantity_prices, history, last_unit_cost] = await Promise.all([
      pricingRepo.getSalePrices(productId),
      pricingRepo.getGroupPrices(productId),
      pricingRepo.getQuantityPrices(productId),
      pricingRepo.getPriceHistory(productId),
      pricingRepo.getLastUnitCost(productId),
    ]);
    return successResponse(res, "OK", { base_prices, group_prices, quantity_prices, history, last_unit_cost });
  } catch (e) { next(e); }
};

export const calculatePrice = async (req, res, next) => {
  try {
    const price = await pricingService.getProductPrice(req.body);
    return successResponse(res, "OK", price);
  } catch (e) { next(e); }
};

export const getCustomerGroups = async (req, res, next) => {
  try {
    const data = await pricingRepo.getCustomerGroups();
    return successResponse(res, "OK", data);
  } catch (e) { next(e); }
};

export const createCustomerGroup = async (req, res, next) => {
  try {
    const data = await pricingRepo.createCustomerGroup(req.body);
    return successResponse(res, "ສ້າງກຸ່ມລູກຄ້າສຳເລັດ", data, 201);
  } catch (e) { next(e); }
};

export const updateCustomerGroup = async (req, res, next) => {
  try {
    const data = await pricingRepo.updateCustomerGroup(req.params.id, req.body);
    return successResponse(res, "ອັບເດດກຸ່ມລູກຄ້າສຳເລັດ", data);
  } catch (e) { next(e); }
};

export const deleteCustomerGroup = async (req, res, next) => {
  try {
    await pricingRepo.deleteCustomerGroup(req.params.id);
    return successResponse(res, "ລຶບກຸ່ມລູກຄ້າສຳເລັດ");
  } catch (e) { next(e); }
};

export const saveBasePrices = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const { prices } = req.body;
    const results = [];
    for (const p of prices) {
      results.push(await pricingRepo.upsertSalePrice({ ...p, product_id: productId, created_by: req.userId }));
    }
    return successResponse(res, "ບັນທຶກລາຄາສຳເລັດ", results);
  } catch (e) { next(e); }
};

export const saveGroupPrices = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const { prices } = req.body;
    await pricingRepo.bulkSaveGroupPrices(productId, prices, req.userId);
    const data = await pricingRepo.getGroupPrices(productId);
    return successResponse(res, "ບັນທຶກລາຄາກຸ່ມສຳເລັດ", data);
  } catch (e) { next(e); }
};

export const saveQuantityPrices = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const { prices } = req.body;
    await pricingRepo.saveQuantityPrices(productId, prices, req.userId);
    const data = await pricingRepo.getQuantityPrices(productId);
    return successResponse(res, "ບັນທຶກລາຄາ Quantity Break ສຳເລັດ", data);
  } catch (e) { next(e); }
};

export const deleteSalePrice = async (req, res, next) => {
  try {
    await pricingRepo.deleteSalePrice(req.params.priceId);
    return successResponse(res, "ລຶບລາຄາສຳເລັດ");
  } catch (e) { next(e); }
};
