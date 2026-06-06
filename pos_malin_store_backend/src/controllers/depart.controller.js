import * as departRepo from "../repositories/depart.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/departs
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const departs = await departRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນພະແນກສຳເລັດ", departs);
    }

    const result = await departRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນພະແນກສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/departs/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const depart = await departRepo.findById(req.params.id);
    if (!depart) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະແນກ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", depart);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/departs
// ============================================
export const create = async (req, res, next) => {
  try {
    const { depart_name } = req.body;

    const exists = await departRepo.findByName(depart_name);
    if (exists) {
      return errorResponse(res, "ຊື່ພະແນກນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const depart = await departRepo.create({
      depart_name,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມພະແນກສຳເລັດ", depart, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/departs/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { depart_name } = req.body;

    const depart = await departRepo.findById(id);
    if (!depart) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະແນກ", 404);
    }

    const exists = await departRepo.findByName(depart_name);
    if (exists && exists.depart_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ພະແນກນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await departRepo.update(id, {
      depart_name,
      updated_at: new Date(),
      updated_by: req.userId,
    });
    const updated = await departRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂພະແນກສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/departs/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const depart = await departRepo.findById(id);
    if (!depart) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະແນກ", 404);
    }

    const used = await departRepo.countEmployees(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີພະນັກງານ ${used} ລາຍການຢູ່ໃນພະແນກນີ້`,
        409
      );
    }

    await departRepo.remove(id);
    return successResponse(res, "ລຶບພະແນກສຳເລັດ");
  } catch (err) {
    next(err);
  }
};