import * as positionRepo from "../repositories/position.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/positions
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const positions = await positionRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນຕຳແໜ່ງສຳເລັດ", positions);
    }

    const result = await positionRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນຕຳແໜ່ງສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/positions/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const position = await positionRepo.findById(req.params.id);
    if (!position) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຕຳແໜ່ງ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", position);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/positions
// ============================================
export const create = async (req, res, next) => {
  try {
    const { position_name } = req.body;

    const exists = await positionRepo.findByName(position_name);
    if (exists) {
      return errorResponse(res, "ຊື່ຕຳແໜ່ງນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const position = await positionRepo.create({
      position_name,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມຕຳແໜ່ງສຳເລັດ", position, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/positions/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { position_name } = req.body;

    const position = await positionRepo.findById(id);
    if (!position) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຕຳແໜ່ງ", 404);
    }

    const exists = await positionRepo.findByName(position_name);
    if (exists && exists.position_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ຕຳແໜ່ງນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await positionRepo.update(id, { position_name, updated_at: new Date() });
    const updated = await positionRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂຕຳແໜ່ງສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/positions/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const position = await positionRepo.findById(id);
    if (!position) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຕຳແໜ່ງ", 404);
    }

    const used = await positionRepo.countEmployees(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີພະນັກງານ ${used} ລາຍການໃຊ້ຕຳແໜ່ງນີ້ຢູ່`,
        409
      );
    }

    await positionRepo.remove(id);
    return successResponse(res, "ລຶບຕຳແໜ່ງສຳເລັດ");
  } catch (err) {
    next(err);
  }
};