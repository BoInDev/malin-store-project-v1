import * as branchRepo from "../repositories/branch.repository.js";
import * as villageRepo from "../repositories/village.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/branches
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const data = await branchRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນສາຂາສຳເລັດ", data);
    }

    const result = await branchRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນສາຂາສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/branches/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const branch = await branchRepo.findById(req.params.id);
    if (!branch) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສາຂາ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", branch);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/branches
// ============================================
export const create = async (req, res, next) => {
  try {
    const { branch_name, address, village_id } = req.body;

    // ກວດຊື່ຊ້ຳ
    const exists = await branchRepo.findByName(branch_name);
    if (exists) {
      return errorResponse(res, "ຊື່ສາຂານີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const branch = await branchRepo.create({
      branch_name,
      address: address || null,
      village_id: village_id || null,
      created_by: req.userId,
    });

    const created = await branchRepo.findById(branch.branch_id);
    return successResponse(res, "ເພີ່ມສາຂາສຳເລັດ", created, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/branches/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { branch_name, address, village_id } = req.body;

    const branch = await branchRepo.findById(id);
    if (!branch) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສາຂາ", 404);
    }

    const exists = await branchRepo.findByName(branch_name);
    if (exists && exists.branch_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ສາຂານີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await branchRepo.update(id, {
      branch_name,
      address: address || null,
      village_id: village_id || null,
      updated_at: new Date(),
      updated_by: req.userId,
    });
    const updated = await branchRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂສາຂາສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/branches/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const branch = await branchRepo.findById(id);
    if (!branch) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສາຂາ", 404);
    }

    const used = await branchRepo.countRelated(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກສາຂານີ້ມີຂໍ້ມູນລາຄາ/ການເຄື່ອນໄຫວສະຕັອກ ${used} ລາຍການຢູ່`,
        409
      );
    }

    await branchRepo.remove(id);
    return successResponse(res, "ລຶບສາຂາສຳເລັດ");
  } catch (err) {
    next(err);
  }
};