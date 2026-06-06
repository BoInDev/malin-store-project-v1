import * as orderRepo from "../repositories/customerOrder.repository.js";
import { Customer, SaleItem } from "../models/index.js";
import {
  successResponse,
  errorResponse,
  paginationResponse,
} from "../utils/response.util.js";
import { hashPassword, comparePassword } from "../utils/bcrypt.util.js";

// ============================================
// POST /api/customer/orders
// ສ້າງຄຳສັ່ງຊື້ໃໝ່
// ============================================
export const createOrder = async (req, res) => {
  try {
    const customerId = req.customerId;
    const order = await orderRepo.createCustomerOrder(customerId, req.body);
    return successResponse(res, "ສ້າງຄຳສັ່ງຊື້ສຳເລັດ", order, 201);
  } catch (error) {
    console.error("❌ createOrder error:", error.message);
    if (error.parent) console.error("❌ MySQL:", error.parent.sqlMessage || error.parent.message);
    return errorResponse(res, error.message, 400);
  }
};

// ============================================
// GET /api/customer/orders
// ດຶງລາຍການຄຳສັ່ງຊື້ຂອງຕົນເອງ
// ============================================
export const getMyOrders = async (req, res) => {
  try {
    const customerId = req.customerId;
    const { page, limit, status } = req.query;
    const result = await orderRepo.getCustomerOrders(customerId, {
      page,
      limit,
      status,
    });
    return paginationResponse(
      res,
      "ດຶງຄຳສັ່ງຊື້ສຳເລັດ",
      result.data,
      result.pagination
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/customer/orders/:id
// ດຶງລາຍລະອຽດຄຳສັ່ງຊື້ (ຂອງຕົນ)
// ============================================
export const getOrderById = async (req, res) => {
  try {
    const customerId = req.customerId;
    const order = await orderRepo.getCustomerOrderById(
      customerId,
      req.params.id
    );
    if (!order) {
      return errorResponse(res, "ບໍ່ພົບຄຳສັ່ງຊື້", 404);
    }
    return successResponse(res, "ດຶງຄຳສັ່ງຊື້ສຳເລັດ", order);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// PUT /api/customer/orders/:id/cancel
// ຍົກເລີກຄຳສັ່ງຊື້
// ============================================
export const cancelOrder = async (req, res) => {
  try {
    const { reason = "", bank_name, account_number, account_name } = req.body || {};
    const order = await orderRepo.cancelCustomerOrder(
      req.customerId,
      req.params.id,
      reason,
      { bank_name, account_number, account_name }
    );
    const msg = order.status_bill_id === 5
      ? "ສົ່ງຄຳຂໍຍົກເລີກສຳເລັດ — ລໍຖ້າ admin ຢືນຢັນ"
      : "ຍົກເລີກຄຳສັ່ງຊື້ສຳເລັດ";
    return successResponse(res, msg, order);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

// ============================================
// GET /api/customer/me
// ດຶງຂໍ້ມູນຕົນເອງ
// ============================================
export const getMe = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.customerId, {
      attributes: { exclude: ["password"] },
    });
    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", customer);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// PUT /api/customer/me
// ແກ້ໄຂໂປຣໄຟລ໌
// ============================================
export const updateMe = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.customerId);
    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }

    // Allow only specific fields
    const allowedFields = ["first_name", "last_name", "phone_number"];
    const updateData = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updateData[f] = req.body[f];
    });

    // ຮອງຮັບ image upload
    if (req.file) {
      updateData.image = req.file.filename;
    }

    updateData.updated_at = new Date();
    updateData.updated_by = req.customerId;

    await customer.update(updateData);

    const updated = customer.toJSON();
    delete updated.password;

    return successResponse(res, "ບັນທຶກສຳເລັດ", updated);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

// ============================================
// PUT /api/customer/me/change-password
// ປ່ຽນລະຫັດຜ່ານ
// ============================================
export const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return errorResponse(res, "ກະລຸນາປ້ອນລະຫັດປະຈຸບັນ ແລະ ລະຫັດໃໝ່", 400);
    }

    if (new_password.length < 6) {
      return errorResponse(res, "ລະຫັດໃໝ່ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວ", 400);
    }

    const customer = await Customer.findByPk(req.customerId);
    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }

    const isValid = await comparePassword(current_password, customer.password);
    if (!isValid) {
      return errorResponse(res, "ລະຫັດປະຈຸບັນບໍ່ຖືກຕ້ອງ", 400);
    }

    const hashed = await hashPassword(new_password);
    await customer.update({ password: hashed, updated_at: new Date() });

    return successResponse(res, "ປ່ຽນລະຫັດຜ່ານສຳເລັດ");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/customer/me/points
// ປະຫວັດຄະແນນ
// ============================================
export const getPointsHistory = async (req, res) => {
  try {
    const result = await orderRepo.getCustomerPointsHistory(req.customerId);
    return successResponse(res, "ດຶງປະຫວັດຄະແນນສຳເລັດ", result);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// POST /api/customerOrder/orders/:id/slip
// ລູກຄ້າ upload ສະລິບການໂອນ
// ============================================
export const uploadSlip = async (req, res) => {
  try {
    if (!req.file) return errorResponse(res, "ກະລຸນາເລືອກຮູບສະລິບ", 400);

    const order = await SaleItem.findOne({
      where: { sale_item_id: req.params.id, customer_id: req.customerId },
    });
    if (!order) return errorResponse(res, "ບໍ່ພົບຄຳສັ່ງຊື້", 404);
    if (order.status_bill_id === 0) return errorResponse(res, "ຄຳສັ່ງຊື້ຖືກຍົກເລີກແລ້ວ", 400);
    if (order.status_bill_id === 4) return errorResponse(res, "ຄຳສັ່ງຊື້ສຳເລັດແລ້ວ", 400);

    await order.update({ payment_slip: req.file.filename });
    return successResponse(res, "ອັບໂຫຼດສະລິບສຳເລັດ", { payment_slip: req.file.filename });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/customer/me/stats
// ສະຖິຕິ dashboard
// ============================================
export const getStats = async (req, res) => {
  try {
    const stats = await orderRepo.getCustomerStats(req.customerId);
    return successResponse(res, "ດຶງສະຖິຕິສຳເລັດ", stats);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
