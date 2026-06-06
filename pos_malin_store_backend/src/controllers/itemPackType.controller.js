import * as packTypeRepo from "../repositories/itemPackType.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/pack-types
// Query: ?page=1&limit=10&search=ກ່ອງ
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const data = await packTypeRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນປະເພດຫີບຫໍ່ສຳເລັດ", data);
    }

    const result = await packTypeRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນປະເພດຫີບຫໍ່ສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/pack-types/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const item = await packTypeRepo.findById(req.params.id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຫີບຫໍ່", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", item);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/pack-types
// Body: { item_pack_type_name }
// ============================================
export const create = async (req, res, next) => {
  try {
    const { item_pack_type_name } = req.body;

    const exists = await packTypeRepo.findByName(item_pack_type_name);
    if (exists) return errorResponse(res, "ຊື່ປະເພດຫີບຫໍ່ນີ້ມີໃນລະບົບແລ້ວ", 409);

    const item = await packTypeRepo.create({ item_pack_type_name });
    return successResponse(res, "ເພີ່ມປະເພດຫີບຫໍ່ສຳເລັດ", item, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/pack-types/:id
// Body: { item_pack_type_name }
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { item_pack_type_name } = req.body;

    const item = await packTypeRepo.findById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຫີບຫໍ່", 404);

    const exists = await packTypeRepo.findByName(item_pack_type_name);
    if (exists && exists.item_pack_type_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ປະເພດຫີບຫໍ່ນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await packTypeRepo.update(id, { item_pack_type_name });
    const updated = await packTypeRepo.findById(id);
    return successResponse(res, "ແກ້ໄຂປະເພດຫີບຫໍ່ສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/pack-types/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const item = await packTypeRepo.findById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຫີບຫໍ່", 404);

    const used = await packTypeRepo.countProducts(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີສິນຄ້າ ${used} ລາຍການອ້າງອີງຢູ່`,
        409
      );
    }

    await packTypeRepo.remove(id);
    return successResponse(res, "ລຶບປະເພດຫີບຫໍ່ສຳເລັດ");
  } catch (err) {
    next(err);
  }
};
