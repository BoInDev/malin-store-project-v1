import * as villageRepo from "../repositories/village.repository.js";
import * as districtRepo from "../repositories/district.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/villages
// Query: ?page=1&limit=10&search=&district_id=1&province_id=1
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";
    const district_id = req.query.district_id ? parseInt(req.query.district_id) : null;
    const province_id = req.query.province_id ? parseInt(req.query.province_id) : null;

    if (!req.query.page && !req.query.limit) {
      const data = await villageRepo.findAll(district_id, province_id);
      return successResponse(res, "ດຶງຂໍ້ມູນບ້ານສຳເລັດ", data);
    }

    const result = await villageRepo.findAllPaginated({
      limit,
      offset,
      search,
      district_id,
      province_id,
    });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນບ້ານສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/villages/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const village = await villageRepo.findById(req.params.id);
    if (!village) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນບ້ານ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", village);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/villages
// ============================================
export const create = async (req, res, next) => {
  try {
    const { village_name, district_id, province_id } = req.body;

    // ກວດສອບເມືອງ
    const district = await districtRepo.findById(district_id);
    if (!district) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນເມືອງ", 404);
    }

    // ກວດສອບວ່າເມືອງຢູ່ໃນແຂວງທີ່ສົ່ງມາແທ້ຫຼືບໍ່
    if (district.province_id !== parseInt(province_id)) {
      return errorResponse(res, "ເມືອງບໍ່ກົງກັບແຂວງທີ່ເລືອກ", 400);
    }

    // ກວດຊື່ຊ້ຳໃນເມືອງດຽວກັນ
    const exists = await villageRepo.findByNameInDistrict(village_name, district_id);
    if (exists) {
      return errorResponse(res, "ຊື່ບ້ານນີ້ມີຢູ່ໃນເມືອງນີ້ແລ້ວ", 409);
    }

    const village = await villageRepo.create({
      village_name,
      district_id,
      province_id,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມບ້ານສຳເລັດ", village, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/villages/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { village_name, district_id, province_id } = req.body;

    const village = await villageRepo.findById(id);
    if (!village) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນບ້ານ", 404);
    }

    const district = await districtRepo.findById(district_id);
    if (!district) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນເມືອງ", 404);
    }

    if (district.province_id !== parseInt(province_id)) {
      return errorResponse(res, "ເມືອງບໍ່ກົງກັບແຂວງທີ່ເລືອກ", 400);
    }

    const exists = await villageRepo.findByNameInDistrict(village_name, district_id);
    if (exists && exists.village_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ບ້ານນີ້ມີຢູ່ໃນເມືອງນີ້ແລ້ວ", 409);
    }

    await villageRepo.update(id, {
      village_name,
      district_id,
      province_id,
      updated_at: new Date(),
      updated_by: req.userId,
    });
    const updated = await villageRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂບ້ານສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/villages/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const village = await villageRepo.findById(id);
    if (!village) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນບ້ານ", 404);
    }

    const used = await villageRepo.countBranches(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີສາຂາ ${used} ສາຂາຢູ່ໃນບ້ານນີ້`,
        409
      );
    }

    await villageRepo.remove(id);
    return successResponse(res, "ລຶບບ້ານສຳເລັດ");
  } catch (err) {
    next(err);
  }
};