import * as repo from "../repositories/cashFloat.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// GET /cash-floats/current — float ທີ່ open ຂອງ employee ນີ້
export const getCurrent = async (req, res) => {
  try {
    const cashFloat = await repo.getOpenFloat(req.userId);
    return successResponse(res, "ດຶງ shift ປັດຈຸບັນສຳເລັດ", cashFloat);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// POST /cash-floats/open — ເປີດ shift
export const openFloat = async (req, res) => {
  try {
    const { open_amount, note } = req.body;
    const cashFloat = await repo.openFloat(req.userId, open_amount, note);
    return successResponse(res, "ເປີດ shift ສຳເລັດ", cashFloat, 201);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// PUT /cash-floats/:id/close — ປິດ shift
export const closeFloat = async (req, res) => {
  try {
    const floatId = parseInt(req.params.id);
    const { close_amount, note } = req.body;
    const cashFloat = await repo.closeFloat(floatId, req.userId, close_amount, note);
    return successResponse(res, "ປິດ shift ສຳເລັດ", cashFloat);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/:id — ລາຍລະອຽດ shift
export const getById = async (req, res) => {
  try {
    const cashFloat = await repo.getFloatById(parseInt(req.params.id));
    if (!cashFloat) return errorResponse(res, "ບໍ່ພົບ shift", 404);
    return successResponse(res, "ດຶງລາຍລະອຽດ shift ສຳເລັດ", cashFloat);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/:id/summary — ລາຍງານ shift
export const getSummary = async (req, res) => {
  try {
    const summary = await repo.getFloatSummary(parseInt(req.params.id));
    return successResponse(res, "ດຶງລາຍງານ shift ສຳເລັດ", summary);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats — ລາຍການ shifts
export const getAll = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { status, employee_id, date_from, date_to } = req.query;

    const result = await repo.listFloats({
      limit,
      offset,
      status: status !== undefined ? parseInt(status) : undefined,
      employee_id: employee_id ? parseInt(employee_id) : undefined,
      date_from,
      date_to,
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງລາຍການ shifts ສຳເລັດ", data, pagination);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// ─────────────────────────────────────────────────────────────
// LEVEL 3 handlers
// ─────────────────────────────────────────────────────────────

// GET /cash-floats/denominations
export const getDenominations = async (req, res) => {
  try {
    const data = await repo.getDenominations();
    return successResponse(res, "ດຶງ denomination ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// POST /cash-floats/:id/counts
export const saveCashCount = async (req, res) => {
  try {
    const { count_type, counts } = req.body;
    if (!["open", "close"].includes(count_type)) {
      return errorResponse(res, "count_type ຕ້ອງເປັນ open ຫຼື close", 400);
    }
    if (!Array.isArray(counts)) {
      return errorResponse(res, "counts ຕ້ອງເປັນ array", 400);
    }
    const data = await repo.saveCashCount(parseInt(req.params.id), count_type, counts);

    // ຄຳນວນ total ແລ້ວ return ກ່ຽວກັບ
    const total = data.reduce((s, r) => s + parseFloat(r.subtotal || 0), 0);
    return successResponse(res, "ບັນທຶກການນັບເງິນສຳເລັດ", { rows: data, total });
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/:id/counts
export const getCashCounts = async (req, res) => {
  try {
    const data = await repo.getCashCounts(parseInt(req.params.id), req.query.count_type);
    return successResponse(res, "ດຶງການນັບເງິນສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/:id/balance
export const getBalance = async (req, res) => {
  try {
    const data = await repo.getCurrentBalance(parseInt(req.params.id));
    return successResponse(res, "ດຶງຍອດເງິນສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// POST /cash-floats/:id/transactions
export const addTransaction = async (req, res) => {
  try {
    const data = await repo.addTransaction(parseInt(req.params.id), req.userId, req.body);
    return successResponse(res, "ບັນທຶກ transaction ສຳເລັດ", data, 201);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/:id/transactions
export const getTransactions = async (req, res) => {
  try {
    const data = await repo.getTransactions(parseInt(req.params.id));
    return successResponse(res, "ດຶງ transactions ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// POST /cash-floats/:id/topup
export const requestTopup = async (req, res) => {
  try {
    const data = await repo.requestTopup(parseInt(req.params.id), req.userId, req.body);
    return successResponse(res, "ສົ່ງຄຳຂໍ Top-up ສຳເລັດ", data, 201);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/topup-requests
export const listTopupRequests = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { float_id, status } = req.query;
    const result = await repo.listTopupRequests({
      float_id: float_id ? parseInt(float_id) : undefined,
      status,
      limit,
      offset,
    });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຄຳຂໍ Top-up ສຳເລັດ", data, pagination);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// PUT /cash-floats/topup-requests/:id/approve
export const approveTopup = async (req, res) => {
  try {
    const data = await repo.approveTopup(parseInt(req.params.id), req.userId, req.body);
    return successResponse(res, "ອະນຸມັດ Top-up ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// PUT /cash-floats/topup-requests/:id/reject
export const rejectTopup = async (req, res) => {
  try {
    const data = await repo.rejectTopup(parseInt(req.params.id), req.userId, req.body);
    return successResponse(res, "ປະຕິເສດ Top-up ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// POST /cash-floats/:id/drop
export const recordDrop = async (req, res) => {
  try {
    const data = await repo.recordDrop(parseInt(req.params.id), req.userId, req.body);
    return successResponse(res, "ບັນທຶກ Drop ສຳເລັດ", data, 201);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/:id/drops
export const getDrops = async (req, res) => {
  try {
    const data = await repo.getDrops(parseInt(req.params.id));
    return successResponse(res, "ດຶງ drops ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/alert-config
export const getAlertConfig = async (req, res) => {
  try {
    const data = await repo.getAlertConfig(req.query.branch_id ? parseInt(req.query.branch_id) : 1);
    return successResponse(res, "ດຶງ alert config ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// PUT /cash-floats/alert-config
export const saveAlertConfig = async (req, res) => {
  try {
    const branchId = req.body.branch_id ? parseInt(req.body.branch_id) : 1;
    const data = await repo.saveAlertConfig(branchId, req.body, req.userId);
    return successResponse(res, "ບັນທຶກ alert config ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// GET /cash-floats/alert-logs
export const getAlertLogs = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { float_id, alert_type } = req.query;
    const result = await repo.getAlertLogs({
      float_id: float_id ? parseInt(float_id) : undefined,
      alert_type,
      limit,
      offset,
    });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງ alert logs ສຳເລັດ", data, pagination);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};

// PUT /cash-floats/alert-logs/:id/ack
export const acknowledgeAlert = async (req, res) => {
  try {
    const data = await repo.acknowledgeAlert(parseInt(req.params.id), req.userId);
    return successResponse(res, "ຮັບຊາບ alert ສຳເລັດ", data);
  } catch (err) {
    return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດ", err.status || 500);
  }
};
