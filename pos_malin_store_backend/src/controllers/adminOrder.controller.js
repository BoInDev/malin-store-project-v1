import * as adminOrderRepo from "../repositories/adminOrder.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/admin/orders
// Query: ?page&limit&search&status_bill_id&payment_status_id&customer_id&date_from&date_to
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { search, status_bill_id, payment_status_id, customer_id, date_from, date_to } = req.query;

    const result = await adminOrderRepo.getCustomerOrders({
      limit,
      offset,
      search: search || "",
      status_bill_id: status_bill_id !== undefined ? parseInt(status_bill_id) : null,
      payment_status_id: payment_status_id !== undefined ? parseInt(payment_status_id) : null,
      customer_id: customer_id ? parseInt(customer_id) : null,
      date_from: date_from || null,
      date_to: date_to || null,
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນຄຳສັ່ງຊື້ສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/admin/orders/stats
// ============================================
export const getStats = async (req, res, next) => {
  try {
    const data = await adminOrderRepo.getOrderStats();
    return successResponse(res, "ດຶງສະຖິຕິຄຳສັ່ງຊື້ສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/admin/orders/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const order = await adminOrderRepo.getOrderById(req.params.id);
    if (!order) return errorResponse(res, "ບໍ່ພົບຄຳສັ່ງຊື້", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", order);
  } catch (err) { next(err); }
};

// ============================================
// PUT /api/admin/orders/:id/confirm
// Body: { warehouse_id }
// ============================================
export const confirmOrder = async (req, res, next) => {
  try {
    const { warehouse_id } = req.body;
    const order = await adminOrderRepo.confirmOrder(
      req.params.id,
      req.userId,
      warehouse_id
    );
    return successResponse(res, "ຢືນຢັນຄຳສັ່ງຊື້ສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};

// ============================================
// PUT /api/admin/orders/:id/ship
// ============================================
export const shipOrder = async (req, res, next) => {
  try {
    const order = await adminOrderRepo.shipOrder(req.params.id, req.userId);
    return successResponse(res, "ອັບເດດສະຖານະການສົ່ງສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};

// ============================================
// PUT /api/admin/orders/:id/deliver
// ============================================
export const deliverOrder = async (req, res, next) => {
  try {
    const order = await adminOrderRepo.deliverOrder(req.params.id, req.userId);
    return successResponse(res, "ຢືນຢັນການຈັດສົ່ງສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};

// ============================================
// PUT /api/admin/orders/:id/cancel
// Body: { reason? }
// ============================================
export const cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await adminOrderRepo.cancelOrderByAdmin(
      req.params.id,
      req.userId,
      reason
    );
    return successResponse(res, "ຍົກເລີກຄຳສັ່ງຊື້ສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};

export const approveCancelRequest = async (req, res, next) => {
  try {
    const order = await adminOrderRepo.approveCancelRequest(req.params.id, req.userId);
    return successResponse(res, "ອະນຸຍາດຄຳຂໍຍົກເລີກສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};

export const rejectCancelRequest = async (req, res, next) => {
  try {
    const order = await adminOrderRepo.rejectCancelRequest(req.params.id, req.userId);
    return successResponse(res, "ປະຕິເສດຄຳຂໍຍົກເລີກສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};

export const markRefunded = async (req, res, next) => {
  try {
    const order = await adminOrderRepo.markRefunded(req.params.id, req.userId);
    return successResponse(res, "ບັນທຶກການໂອນຄືນສຳເລັດ", order);
  } catch (err) {
    if (err.status) return errorResponse(res, err.message, err.status);
    next(err);
  }
};
