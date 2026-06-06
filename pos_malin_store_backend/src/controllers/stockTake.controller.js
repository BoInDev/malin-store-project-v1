import * as repo from "../repositories/stockTake.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { warehouse_id, status, date_from, date_to } = req.query;
    const result = await repo.findAllPaginated({
      limit, offset,
      warehouse_id: warehouse_id ? parseInt(warehouse_id) : null,
      status, date_from, date_to,
    });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງລາຍການ Stock Take ສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const take = await repo.findById(req.params.id);
    if (!take) return errorResponse(res, "ບໍ່ພົບ Stock Take", 404);
    return successResponse(res, "ສຳເລັດ", take);
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const data = await repo.createStockTake(req.body, req.userId);
    return successResponse(res, "ສ້າງ Stock Take ສຳເລັດ", data, 201);
  } catch (err) { next(err); }
};

export const updateCount = async (req, res, next) => {
  try {
    const { detail_id, actual_quantity } = req.body;
    const data = await repo.updateCount(req.params.id, detail_id, actual_quantity, req.userId);
    return successResponse(res, "ອັບເດດຈຳນວນສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const complete = async (req, res, next) => {
  try {
    const data = await repo.completeStockTake(req.params.id, req.userId);
    return successResponse(res, "ສຳເລັດການນັບ", data);
  } catch (err) { next(err); }
};

export const applyAdjustments = async (req, res, next) => {
  try {
    const data = await repo.applyAdjustments(req.params.id, req.userId);
    return successResponse(res, "ປັບປຸງ Stock ສຳເລັດ", data);
  } catch (err) { next(err); }
};
