import * as repo from "../repositories/stockMovement.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { product_id, branch_id, movement_type_id, movement_type,
            warehouse_id, reference_type, date_from, date_to } = req.query;
    const result = await repo.findAllPaginated({
      limit, offset,
      product_id:       product_id       ? parseInt(product_id)       : null,
      branch_id:        branch_id        ? parseInt(branch_id)        : null,
      movement_type_id: movement_type_id ? parseInt(movement_type_id) : null,
      movement_type:    movement_type    || null,
      warehouse_id:     warehouse_id     ? parseInt(warehouse_id)     : null,
      reference_type:   reference_type   || null,
      date_from, date_to,
    });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນການເຄື່ອນໄຫວສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

export const getTypes = async (req, res, next) => {
  try { return successResponse(res, "ສຳເລັດ", await repo.findAllTypes()); }
  catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const m = await repo.findById(req.params.id);
    if (!m) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ", 404);
    return successResponse(res, "ສຳເລັດ", m);
  } catch (err) { next(err); }
};

export const getByProduct = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const result = await repo.findByProduct(req.params.id, { limit, offset });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

export const getByReference = async (req, res, next) => {
  try {
    const data = await repo.findByReference(req.params.type, req.params.id);
    return successResponse(res, "ສຳເລັດ", data);
  } catch (err) { next(err); }
};
