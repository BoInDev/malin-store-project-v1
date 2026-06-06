import * as customerRepo from "../repositories/customer.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";
import { hashPassword } from "../utils/bcrypt.util.js";
import fs from "fs";
import path from "path";

const CUSTOMER_ROLE_ID = 5;

// ============================================
// GET /api/customers
// Query: ?page=1&limit=10&search=&role_id=
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";
    const role_id = req.query.role_id ? parseInt(req.query.role_id) : null;

    if (!req.query.page && !req.query.limit) {
      const data = await customerRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນລູກຄ້າສຳເລັດ", attachImageUrl(data, req));
    }

    const result = await customerRepo.findAllPaginated({ limit, offset, search, role_id });
    const { data, pagination } = getPagingData(result, page, limit);

    return paginationResponse(
      res,
      "ດຶງຂໍ້ມູນລູກຄ້າສຳເລັດ",
      attachImageUrl(data, req),
      pagination
    );
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/customers/stats
// ============================================
export const getStats = async (req, res, next) => {
  try {
    const [stats, topCustomers] = await Promise.all([
      customerRepo.getStats(),
      customerRepo.getTopCustomers(req.query.limit || 10),
    ]);

    return successResponse(res, "ດຶງສະຖິຕິລູກຄ້າສຳເລັດ", {
      ...stats,
      top_customers: attachImageUrl(topCustomers, req),
    });
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/customers/:id
// Query: ?include=sales
// ============================================
export const getById = async (req, res, next) => {
  try {
    const include = req.query.include;
    const customer = include === "sales"
      ? await customerRepo.findByIdWithSales(req.params.id)
      : await customerRepo.findById(req.params.id);

    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", attachImageUrl([customer], req)[0]);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/customers
// FormData: { first_name, last_name, phone_number, password, points, image }
// ============================================
export const create = async (req, res, next) => {
  try {
    const { first_name, last_name, phone_number, password, points } = req.body;

    const exists = await customerRepo.findByPhone(phone_number);
    if (exists) {
      if (req.file) deleteUploadedFile(req.file.path);
      return errorResponse(res, "ເບີໂທນີ້ຖືກໃຊ້ແລ້ວ", 409);
    }

    const customerData = {
      first_name,
      last_name,
      phone_number,
      role_id: CUSTOMER_ROLE_ID,
      points: points || 0,
      created_by: req.userId,
    };

    if (password) {
      customerData.password = await hashPassword(password);
    }
    if (req.file) {
      customerData.image = req.file.filename;
    }

    const customer = await customerRepo.create(customerData);
    const created = await customerRepo.findById(customer.customer_id);

    return successResponse(res, "ເພີ່ມລູກຄ້າສຳເລັດ", attachImageUrl([created], req)[0], 201);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
};

// ============================================
// PUT /api/customers/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, phone_number, points } = req.body;

    const customer = await customerRepo.findById(id);
    if (!customer) {
      if (req.file) deleteUploadedFile(req.file.path);
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }

    const exists = await customerRepo.findByPhone(phone_number);
    if (exists && exists.customer_id !== parseInt(id)) {
      if (req.file) deleteUploadedFile(req.file.path);
      return errorResponse(res, "ເບີໂທນີ້ຖືກໃຊ້ແລ້ວ", 409);
    }

    const updateData = {
      first_name,
      last_name,
      phone_number,
      updated_at: new Date(),
      updated_by: req.userId,
    };

    if (points !== undefined) updateData.points = points;

    if (req.file) {
      if (customer.image) {
        deleteUploadedFile(path.join("public/uploads/customers", customer.image));
      }
      updateData.image = req.file.filename;
    }

    await customerRepo.update(id, updateData);
    const updated = await customerRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂລູກຄ້າສຳເລັດ", attachImageUrl([updated], req)[0]);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
};

// ============================================
// PUT /api/customers/:id/points
// Body: { points, action: "add" | "subtract" | "set" }
// ============================================
export const updatePoints = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { points, action = "add" } = req.body;

    const customer = await customerRepo.findById(id);
    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }

    let newPoints;
    if (action === "add") {
      newPoints = (customer.points || 0) + points;
    } else if (action === "subtract") {
      newPoints = (customer.points || 0) - points;
      if (newPoints < 0) return errorResponse(res, "ຄະແນນບໍ່ພຽງພໍ", 400);
    } else {
      newPoints = points;
    }

    await customerRepo.updatePoints(id, newPoints);
    const updated = await customerRepo.findById(id);

    return successResponse(res, "ອັບເດດຄະແນນສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/customers/:id/reset-password
// Body: { new_password }
// ============================================
export const resetPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { new_password } = req.body;

    const customer = await customerRepo.findById(id);
    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }

    const hashedPassword = await hashPassword(new_password);
    await customerRepo.updatePassword(id, hashedPassword);

    return successResponse(res, "ປ່ຽນລະຫັດຜ່ານລູກຄ້າສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/customers/:id
// - ມີ sale history → ບໍ່ອະນຸຍາດລຶບ (ກ່ອນລຶບ history ກ່ອນ)
// - ບໍ່ມີ → hard delete + ລຶບຮູບ
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const customer = await customerRepo.findById(id);
    if (!customer) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
    }

    const saleCount = await customerRepo.countSales(id);
    if (saleCount > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກລູກຄ້ານີ້ມີປະຫວັດການສັ່ງຊື້ ${saleCount} ລາຍການ`,
        409
      );
    }

    if (customer.image) {
      deleteUploadedFile(path.join("public/uploads/customers", customer.image));
    }

    await customerRepo.remove(id);
    return successResponse(res, "ລຶບລູກຄ້າສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// Helpers
// ============================================
const attachImageUrl = (data, req) => {
  const appPath = process.env.APPPath || `${req.protocol}://${req.get("host")}`;
  return data.map((item) => {
    const obj = item.toJSON ? item.toJSON() : item;
    if (obj.image) {
      obj.image_url = `${appPath}/uploads/customers/${obj.image}`;
    }
    return obj;
  });
};

const deleteUploadedFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.error("Error deleting file:", err.message);
  }
};
