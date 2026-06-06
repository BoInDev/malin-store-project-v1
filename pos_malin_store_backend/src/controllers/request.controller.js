import { randomUUID } from "crypto";
import * as repo from "../repositories/request.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";
import db from "../models/index.js";

// ============================================================
// GET /api/requests
// ============================================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { search, request_type_id, request_status_id, status, priority,
            from_warehouse_id, to_warehouse_id, date_from, date_to } = req.query;
    const result = await repo.findAllPaginated({
      limit, offset, search,
      request_type_id:   request_type_id   ? parseInt(request_type_id)   : null,
      request_status_id: request_status_id ? parseInt(request_status_id) : null,
      status, priority,
      from_warehouse_id: from_warehouse_id ? parseInt(from_warehouse_id) : null,
      to_warehouse_id:   to_warehouse_id   ? parseInt(to_warehouse_id)   : null,
      date_from, date_to,
    });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນໃບເບີກສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

export const getStats = async (req, res, next) => {
  try {
    return successResponse(res, "ສຳເລັດ", await repo.getStats());
  } catch (err) { next(err); }
};

// ============================================================
// GET /api/requests/:id
// ============================================================
export const getById = async (req, res, next) => {
  try {
    const r = await repo.findById(req.params.id);
    if (!r) return errorResponse(res, "ບໍ່ພົບໃບເບີກ", 404);
    return successResponse(res, "ສຳເລັດ", r);
  } catch (err) { next(err); }
};

// ============================================================
// POST /api/requests
// ============================================================
export const create = async (req, res, next) => {
  try {
    const data = await repo.createRequest(req.body, req.userId);
    return successResponse(res, "ສ້າງໃບເບີກສຳເລັດ", data, 201);
  } catch (err) { next(err); }
};

// POST /api/requests/urgent
export const createUrgent = async (req, res, next) => {
  try {
    const data = await repo.createRequest({ ...req.body, priority: "urgent" }, req.userId);
    return successResponse(res, "ສ້າງໃບເບີກດ່ວນສຳເລັດ", data, 201);
  } catch (err) { next(err); }
};

// ============================================================
// Workflow actions
// ============================================================
export const approve = async (req, res, next) => {
  try {
    const data = await repo.approveRequest(req.params.id, req.userId, req.body.approved_items || []);
    return successResponse(res, "ອະນຸມັດສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const reject = async (req, res, next) => {
  try {
    const data = await repo.rejectRequest(req.params.id, req.userId, req.body.reason);
    return successResponse(res, "ປະຕິເສດສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const startPicking = async (req, res, next) => {
  try {
    const data = await repo.startPicking(req.params.id, req.userId);
    return successResponse(res, "ເລີ່ມຈັດສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const completePicking = async (req, res, next) => {
  try {
    const data = await repo.completePicking(req.params.id, req.userId, req.body.picked_items || []);
    return successResponse(res, "ຈັດສຳເລັດ — stock ໂອນແລ້ວ", data);
  } catch (err) { next(err); }
};

export const receive = async (req, res, next) => {
  try {
    const data = await repo.receiveRequest(req.params.id, req.userId, req.body.notes);
    return successResponse(res, "ຮັບສິນຄ້າສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const cancel = async (req, res, next) => {
  try {
    const data = await repo.cancelRequest(req.params.id, req.userId, req.body.reason);
    return successResponse(res, "ຍົກເລີກສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================================
// Legacy endpoints (kept for backward compat)
// ============================================================
export const getTypes    = async (req, res, next) => { try { return successResponse(res, "ສຳເລັດ", await repo.findAllTypes());    } catch(e){next(e);} };
export const getStatuses = async (req, res, next) => { try { return successResponse(res, "ສຳເລັດ", await repo.findAllStatuses()); } catch(e){next(e);} };

export const getCart = async (req, res, next) => {
  try { return successResponse(res, "ສຳເລັດ", await repo.findCartByUuid(req.params.uuid)); } catch(e){next(e);}
};
export const addCartItem = async (req, res, next) => {
  try { return successResponse(res,"ເພີ່ມ",await repo.addToCart({...req.body, request_uuid: req.params.uuid}),201); } catch(e){next(e);}
};
export const removeCartItem = async (req, res, next) => {
  try { await repo.removeCartItem(req.params.item_id); return successResponse(res,"ລຶບ"); } catch(e){next(e);}
};
export const clearCart = async (req, res, next) => {
  try { await repo.clearCart(req.params.uuid); return successResponse(res,"ລ້າງ"); } catch(e){next(e);}
};
