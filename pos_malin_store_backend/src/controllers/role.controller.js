import * as roleRepo from "../repositories/role.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/roles
// Query: ?page=1&limit=10&search=admin
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    // ຖ້າບໍ່ມີ pagination param → ສົ່ງ array ປົກກະຕິ
    if (!req.query.page && !req.query.limit) {
      const roles = await roleRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນບົດບາດສຳເລັດ", roles);
    }

    const result = await roleRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(res, "ດຶງຂໍ້ມູນບົດບາດສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/roles/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const role = await roleRepo.findById(req.params.id);
    if (!role) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນບົດບາດ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", role);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/roles
// ============================================
export const create = async (req, res, next) => {
  try {
    const { role_name } = req.body;

    // ກວດສອບຊື່ຊ້ຳ
    const exists = await roleRepo.findByName(role_name);
    if (exists) {
      return errorResponse(res, "ຊື່ບົດບາດນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const role = await roleRepo.create({
      role_name,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມບົດບາດສຳເລັດ", role, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/roles/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role_name } = req.body;

    const role = await roleRepo.findById(id);
    if (!role) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນບົດບາດ", 404);
    }

    // ກວດຊື່ຊ້ຳ (ຍົກເວັ້ນ id ປັດຈຸບັນ)
    const exists = await roleRepo.findByName(role_name);
    if (exists && exists.role_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ບົດບາດນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await roleRepo.update(id, { role_name, updated_at: new Date() });
    const updated = await roleRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂບົດບາດສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/roles/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const role = await roleRepo.findById(id);
    if (!role) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນບົດບາດ", 404);
    }

    const used = await roleRepo.countUsers(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີຜູ້ໃຊ້ ${used} ລາຍການໃຊ້ບົດບາດນີ້ຢູ່`,
        409
      );
    }

    await roleRepo.remove(id);
    return successResponse(res, "ລຶບບົດບາດສຳເລັດ");
  } catch (err) {
    next(err);
  }
};