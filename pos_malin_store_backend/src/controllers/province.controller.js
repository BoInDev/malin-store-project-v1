import * as provinceRepo from "../repositories/province.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/provinces
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const data = await provinceRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນແຂວງສຳເລັດ", data);
    }

    const result = await provinceRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນແຂວງສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/provinces/:id
// Query: ?include=districts
// ============================================
export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const include = req.query.include;

    const province = include === "districts"
      ? await provinceRepo.findByIdWithDistricts(id)
      : await provinceRepo.findById(id);

    if (!province) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນແຂວງ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", province);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/provinces
// ============================================
export const create = async (req, res, next) => {
  try {
    const { province_name } = req.body;

    const exists = await provinceRepo.findByName(province_name);
    if (exists) {
      return errorResponse(res, "ຊື່ແຂວງນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const province = await provinceRepo.create({
      province_name,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມແຂວງສຳເລັດ", province, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/provinces/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { province_name } = req.body;

    const province = await provinceRepo.findById(id);
    if (!province) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນແຂວງ", 404);
    }

    const exists = await provinceRepo.findByName(province_name);
    if (exists && exists.province_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ແຂວງນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await provinceRepo.update(id, {
      province_name,
      updated_at: new Date(),
      updated_by: req.userId,
    });
    const updated = await provinceRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂແຂວງສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/provinces/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const province = await provinceRepo.findById(id);
    if (!province) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນແຂວງ", 404);
    }

    const used = await provinceRepo.countDistricts(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີເມືອງ ${used} ເມືອງຢູ່ໃນແຂວງນີ້`,
        409
      );
    }

    await provinceRepo.remove(id);
    return successResponse(res, "ລຶບແຂວງສຳເລັດ");
  } catch (err) {
    next(err);
  }
};