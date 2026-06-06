import * as categoryRepo from "../repositories/itemProductCategory.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const data = await categoryRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນປະເພດສິນຄ້າສຳເລັດ", data);
    }

    const result = await categoryRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນປະເພດສິນຄ້າສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const item = await categoryRepo.findById(req.params.id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດສິນຄ້າ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", item);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const { item_product_category_name } = req.body;

    const exists = await categoryRepo.findByName(item_product_category_name);
    if (exists) return errorResponse(res, "ຊື່ປະເພດສິນຄ້ານີ້ມີໃນລະບົບແລ້ວ", 409);

    const item = await categoryRepo.create({ item_product_category_name });
    return successResponse(res, "ເພີ່ມປະເພດສິນຄ້າສຳເລັດ", item, 201);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { item_product_category_name } = req.body;

    const item = await categoryRepo.findById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດສິນຄ້າ", 404);

    const exists = await categoryRepo.findByName(item_product_category_name);
    if (exists && exists.item_product_category_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ປະເພດສິນຄ້ານີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await categoryRepo.update(id, { item_product_category_name });
    const updated = await categoryRepo.findById(id);
    return successResponse(res, "ແກ້ໄຂປະເພດສິນຄ້າສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await categoryRepo.findById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດສິນຄ້າ", 404);

    const used = await categoryRepo.countProducts(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີສິນຄ້າ ${used} ລາຍການອ້າງອີງຢູ່`,
        409
      );
    }

    await categoryRepo.remove(id);
    return successResponse(res, "ລຶບປະເພດສິນຄ້າສຳເລັດ");
  } catch (err) {
    next(err);
  }
};