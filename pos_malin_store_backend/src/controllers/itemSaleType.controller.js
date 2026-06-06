import * as saleTypeRepo from "../repositories/itemSaleType.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/sale-types
// Query: ?page=1&limit=10&search=ຂາຍ
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const data = await saleTypeRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນປະເພດການຂາຍສຳເລັດ", data);
    }

    const result = await saleTypeRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນປະເພດການຂາຍສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/sale-types/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const item = await saleTypeRepo.findById(req.params.id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດການຂາຍ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", item);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/sale-types
// Body: { item_sale_type_name }
// ============================================
export const create = async (req, res, next) => {
  try {
    const { item_sale_type_name } = req.body;

    const exists = await saleTypeRepo.findByName(item_sale_type_name);
    if (exists) return errorResponse(res, "ຊື່ປະເພດການຂາຍນີ້ມີໃນລະບົບແລ້ວ", 409);

    const item = await saleTypeRepo.create({ item_sale_type_name });
    return successResponse(res, "ເພີ່ມປະເພດການຂາຍສຳເລັດ", item, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/sale-types/:id
// Body: { item_sale_type_name }
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { item_sale_type_name } = req.body;

    const item = await saleTypeRepo.findById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດການຂາຍ", 404);

    const exists = await saleTypeRepo.findByName(item_sale_type_name);
    if (exists && exists.item_sale_type_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ປະເພດການຂາຍນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await saleTypeRepo.update(id, { item_sale_type_name });
    const updated = await saleTypeRepo.findById(id);
    return successResponse(res, "ແກ້ໄຂປະເພດການຂາຍສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/sale-types/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const item = await saleTypeRepo.findById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດການຂາຍ", 404);

    const used = await saleTypeRepo.countProducts(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີສິນຄ້າ ${used} ລາຍການອ້າງອີງຢູ່`,
        409
      );
    }

    await saleTypeRepo.remove(id);
    return successResponse(res, "ລຶບປະເພດການຂາຍສຳເລັດ");
  } catch (err) {
    next(err);
  }
};
