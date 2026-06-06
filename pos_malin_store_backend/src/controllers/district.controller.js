import * as districtRepo from "../repositories/district.repository.js";
import * as provinceRepo from "../repositories/province.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/districts
// Query: ?page=1&limit=10&search=&province_id=1
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";
    const province_id = req.query.province_id ? parseInt(req.query.province_id) : null;

    if (!req.query.page && !req.query.limit) {
      const data = await districtRepo.findAll(province_id);
      return successResponse(res, "ດຶງຂໍ້ມູນເມືອງສຳເລັດ", data);
    }

    const result = await districtRepo.findAllPaginated({
      limit,
      offset,
      search,
      province_id,
    });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນເມືອງສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/districts/:id
// Query: ?include=villages
// ============================================
export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const include = req.query.include;

    const district = include === "villages"
      ? await districtRepo.findByIdWithVillages(id)
      : await districtRepo.findById(id);

    if (!district) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນເມືອງ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", district);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/districts
// ============================================
export const create = async (req, res, next) => {
  try {
    const { district_name, province_id } = req.body;

    // ກວດສອບແຂວງ
    const province = await provinceRepo.findById(province_id);
    if (!province) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນແຂວງ", 404);
    }

    // ກວດຊື່ຊ້ຳໃນແຂວງດຽວກັນ
    const exists = await districtRepo.findByNameInProvince(district_name, province_id);
    if (exists) {
      return errorResponse(res, "ຊື່ເມືອງນີ້ມີຢູ່ໃນແຂວງນີ້ແລ້ວ", 409);
    }

    const district = await districtRepo.create({
      district_name,
      province_id,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມເມືອງສຳເລັດ", district, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/districts/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { district_name, province_id } = req.body;

    const district = await districtRepo.findById(id);
    if (!district) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນເມືອງ", 404);
    }

    const province = await provinceRepo.findById(province_id);
    if (!province) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນແຂວງ", 404);
    }

    const exists = await districtRepo.findByNameInProvince(district_name, province_id);
    if (exists && exists.district_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ເມືອງນີ້ມີຢູ່ໃນແຂວງນີ້ແລ້ວ", 409);
    }

    await districtRepo.update(id, {
      district_name,
      province_id,
      updated_at: new Date(),
      updated_by: req.userId,
    });
    const updated = await districtRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂເມືອງສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/districts/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const district = await districtRepo.findById(id);
    if (!district) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນເມືອງ", 404);
    }

    const used = await districtRepo.countVillages(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີບ້ານ ${used} ບ້ານຢູ່ໃນເມືອງນີ້`,
        409
      );
    }

    await districtRepo.remove(id);
    return successResponse(res, "ລຶບເມືອງສຳເລັດ");
  } catch (err) {
    next(err);
  }
};