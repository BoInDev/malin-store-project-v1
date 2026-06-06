import * as employeeRepo from "../repositories/employee.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";
import { hashPassword } from "../utils/bcrypt.util.js";
import fs from "fs";
import path from "path";

// ============================================
// GET /api/employees/stats
// ============================================
export const getStats = async (req, res, next) => {
  try {
    const [total, byDepart] = await Promise.all([
      employeeRepo.findAll().then((r) => r.length),
      employeeRepo.getStatsByDepart(),
    ]);

    return successResponse(res, "ດຶງສະຖິຕິພະນັກງານສຳເລັດ", {
      total,
      by_depart: byDepart.map((item) => {
        const obj = item.toJSON ? item.toJSON() : item;
        return {
          depart_id: obj.depart_id,
          depart_name: obj.depart ? obj.depart.depart_name : null,
          total: parseInt(obj.total),
        };
      }),
    });
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/employees
// Query: ?page=1&limit=10&search=&role_id=&depart_id=
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";
    const role_id = req.query.role_id ? parseInt(req.query.role_id) : null;
    const depart_id = req.query.depart_id ? parseInt(req.query.depart_id) : null;

    if (!req.query.page && !req.query.limit) {
      const data = await employeeRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນພະນັກງານສຳເລັດ", attachImageUrl(data, req));
    }

    const result = await employeeRepo.findAllPaginated({
      limit,
      offset,
      search,
      role_id,
      depart_id,
    });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(
      res,
      "ດຶງຂໍ້ມູນພະນັກງານສຳເລັດ",
      attachImageUrl(data, req),
      pagination
    );
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/employees/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const employee = await employeeRepo.findById(req.params.id);
    if (!employee) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະນັກງານ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", attachImageUrl([employee], req)[0]);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/employees
// FormData: { first_name, last_name, phone_number, password, role_id, depart_id, position_id, image }
// ============================================
export const create = async (req, res, next) => {
  try {
    const { first_name, last_name, phone_number, password, role_id, depart_id, position_id, warehouse_id } =
      req.body;

    // ກວດເບີໂທຊ້ຳ
    if (phone_number) {
      const exists = await employeeRepo.findByPhone(phone_number);
      if (exists) {
        // ລຶບໄຟລ໌ທີ່ upload ມາ
        if (req.file) deleteUploadedFile(req.file.path);
        return errorResponse(res, "ເບີໂທນີ້ຖືກໃຊ້ແລ້ວ", 409);
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    const employeeData = {
      first_name,
      last_name,
      phone_number,
      password: hashedPassword,
      role_id,
      depart_id: depart_id || null,
      position_id: position_id || null,
      warehouse_id: warehouse_id || null,
      created_by: req.userId,
    };

    // ຖ້າມີ upload ຮູບ → ບັນທຶກຊື່ໄຟລ໌ (ບໍ່ມີ column ໃນ DB ປັດຈຸບັນ - ຕ້ອງເພີ່ມ)
    // NOTE: ຖ້າຢາກເກັບຮູບ → ຕ້ອງເພີ່ມ column `image` ໃນ DB + Model
    if (req.file) {
      employeeData.image = req.file.filename;
    }

    const employee = await employeeRepo.create(employeeData);
    const created = await employeeRepo.findById(employee.employee_id);

    return successResponse(res, "ເພີ່ມພະນັກງານສຳເລັດ", attachImageUrl([created], req)[0], 201);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
};

// ============================================
// PUT /api/employees/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, phone_number, role_id, depart_id, position_id, warehouse_id } = req.body;

    const employee = await employeeRepo.findById(id);
    if (!employee) {
      if (req.file) deleteUploadedFile(req.file.path);
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະນັກງານ", 404);
    }

    // ກວດເບີໂທຊ້ຳ (ຍົກເວັ້ນຕົວເອງ)
    if (phone_number) {
      const exists = await employeeRepo.findByPhone(phone_number);
      if (exists && exists.employee_id !== parseInt(id)) {
        if (req.file) deleteUploadedFile(req.file.path);
        return errorResponse(res, "ເບີໂທນີ້ຖືກໃຊ້ແລ້ວ", 409);
      }
    }

    const updateData = {
      first_name,
      last_name,
      phone_number,
      role_id,
      depart_id: depart_id || null,
      warehouse_id: warehouse_id !== undefined ? (warehouse_id || null) : undefined,
      position_id: position_id || null,
      updated_at: new Date(),
      updated_by: req.userId,
    };

    // ຖ້າມີຮູບໃໝ່ → ລຶບຮູບເກົ່າ + ບັນທຶກໃໝ່
    if (req.file) {
      if (employee.image) {
        deleteUploadedFile(path.join("public/uploads/employees", employee.image));
      }
      updateData.image = req.file.filename;
    }

    await employeeRepo.update(id, updateData);
    const updated = await employeeRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂພະນັກງານສຳເລັດ", attachImageUrl([updated], req)[0]);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
};

// ============================================
// PUT /api/employees/:id/reset-password
// Body: { new_password }
// (Admin reset password ຂອງພະນັກງານ)
// ============================================
export const resetPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { new_password } = req.body;

    const employee = await employeeRepo.findById(id);
    if (!employee) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະນັກງານ", 404);
    }

    const hashedPassword = await hashPassword(new_password);
    await employeeRepo.updatePassword(id, hashedPassword);

    return successResponse(res, "ປ່ຽນລະຫັດຜ່ານສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/employees/:id
// - ມີ sale/movement history → ບໍ່ອະນຸຍາດລຶບ (409)
// - ບໍ່ມີ → hard delete + ລຶບຮູບ
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const employee = await employeeRepo.findById(id);
    if (!employee) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະນັກງານ", 404);
    }

    if (parseInt(id) === req.userId) {
      return errorResponse(res, "ບໍ່ສາມາດລຶບບັນຊີຂອງຕົນເອງໄດ້", 400);
    }

    const historyCount = await employeeRepo.countSaleHistory(id);
    if (historyCount > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກພະນັກງານນີ້ມີປະຫວັດການໃຊ້ງານ ${historyCount} ລາຍການ`,
        409
      );
    }

    if (employee.image) {
      deleteUploadedFile(path.join("public/uploads/employees", employee.image));
    }

    await employeeRepo.remove(id);
    return successResponse(res, "ລຶບພະນັກງານສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// Helper: ໃສ່ URL prefix ໃຫ້ image
// ============================================
const attachImageUrl = (data, req) => {
  const appPath = process.env.APPPath || `${req.protocol}://${req.get("host")}`;
  return data.map((item) => {
    const obj = item.toJSON ? item.toJSON() : item;
    if (obj.image) {
      obj.image_url = `${appPath}/uploads/employees/${obj.image}`;
    }
    return obj;
  });
};

// ============================================
// Helper: ລຶບໄຟລ໌
// ============================================
const deleteUploadedFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.error("Error deleting file:", err.message);
  }
};