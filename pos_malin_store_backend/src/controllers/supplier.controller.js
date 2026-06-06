import * as supplierRepo from "../repositories/supplier.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/suppliers
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";

    if (!req.query.page && !req.query.limit) {
      const data = await supplierRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນຜູ້ສະໜອງສຳເລັດ", data);
    }

    const result = await supplierRepo.findAllPaginated({ limit, offset, search });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນຜູ້ສະໜອງສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/suppliers/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const supplier = await supplierRepo.findById(req.params.id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", supplier);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/suppliers
// ============================================
export const create = async (req, res, next) => {
  try {
    const { supplier_name, supplier_code, phone_number, email, address } = req.body;

    if (supplier_code) {
      const exists = await supplierRepo.findByCode(supplier_code);
      if (exists) return errorResponse(res, "ລະຫັດຜູ້ສະໜອງນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const supplier = await supplierRepo.create({
      supplier_name,
      supplier_code: supplier_code || null,
      phone_number: phone_number || null,
      email: email || null,
      address: address || null,
    });

    return successResponse(res, "ເພີ່ມຜູ້ສະໜອງສຳເລັດ", supplier, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/suppliers/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { supplier_name, supplier_code, phone_number, email, address } = req.body;

    const supplier = await supplierRepo.findById(id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);

    if (supplier_code) {
      const exists = await supplierRepo.findByCode(supplier_code);
      if (exists && exists.supplier_id !== parseInt(id)) {
        return errorResponse(res, "ລະຫັດຜູ້ສະໜອງນີ້ມີໃນລະບົບແລ້ວ", 409);
      }
    }

    await supplierRepo.update(id, {
      supplier_name,
      supplier_code: supplier_code || null,
      phone_number: phone_number || null,
      email: email || null,
      address: address || null,
    });

    const updated = await supplierRepo.findById(id);
    return successResponse(res, "ແກ້ໄຂຜູ້ສະໜອງສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/suppliers/:id
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await supplierRepo.findById(id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);

    const productCount = await supplierRepo.countSupplierProducts(id);
    if (productCount > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກຜູ້ສະໜອງນີ້ມີສິນຄ້າ ${productCount} ລາຍການ`,
        409
      );
    }

    await supplierRepo.remove(id);
    return successResponse(res, "ລຶບຜູ້ສະໜອງສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/suppliers/:id/products
// ============================================
export const getProducts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await supplierRepo.findById(id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສິນຄ້າຜູ້ສະໜອງສຳເລັດ", supplier.supplierProducts);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/suppliers/:id/costs
// ============================================
export const getAllCosts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await supplierRepo.findById(id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);
    const costs = await supplierRepo.findAllCostsBySupplier(id);
    return successResponse(res, "ດຶງຂໍ້ມູນລາຄາຕົ້ນທຶນສຳເລັດ", costs);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/suppliers/:id/products
// ເພີ່ມສິນຄ້າທີ່ຜູ້ສະໜອງຈໍາໜ່າຍ
// ============================================
export const addProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { product_id, supplier_product_code, lead_time_days, buying_status } = req.body;

    const supplier = await supplierRepo.findById(id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);

    // ກວດຊ້ຳ
    const exists = await supplierRepo.findSupplierProduct(id, product_id);
    if (exists) return errorResponse(res, "ສິນຄ້ານີ້ຜູກໄວ້ກັບຜູ້ສະໜອງນີ້ແລ້ວ", 409);

    const item = await supplierRepo.addSupplierProduct({
      supplier_id: parseInt(id),
      product_id,
      supplier_product_code: supplier_product_code || null,
      lead_time_days: lead_time_days || 0,
      buying_status: buying_status || "active",
    });

    const created = await supplierRepo.findSupplierProductById(item.supplier_product_id);
    return successResponse(res, "ເພີ່ມສິນຄ້າຜູ້ສະໜອງສຳເລັດ", created, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/suppliers/:id/products/:sp_id
// ============================================
export const updateProduct = async (req, res, next) => {
  try {
    const { sp_id } = req.params;
    const { supplier_product_code, lead_time_days, buying_status } = req.body;

    const item = await supplierRepo.findSupplierProductById(sp_id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ", 404);

    await supplierRepo.updateSupplierProduct(sp_id, {
      supplier_product_code: supplier_product_code || null,
      lead_time_days: lead_time_days || 0,
      buying_status: buying_status || "active",
    });

    const updated = await supplierRepo.findSupplierProductById(sp_id);
    return successResponse(res, "ແກ້ໄຂສິນຄ້າຜູ້ສະໜອງສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/suppliers/:id/products/:sp_id
// ============================================
export const removeProduct = async (req, res, next) => {
  try {
    const { sp_id } = req.params;
    const item = await supplierRepo.findSupplierProductById(sp_id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ", 404);

    await supplierRepo.removeSupplierProduct(sp_id);
    return successResponse(res, "ລຶບສິນຄ້າຜູ້ສະໜອງສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/suppliers/:id/costs
// ເພີ່ມລາຄາຕົ້ນທຶນ
// ============================================
export const addCost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { product_id, cost_price, currency_code, effective_date } = req.body;

    const supplier = await supplierRepo.findById(id);
    if (!supplier) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ສະໜອງ", 404);

    // ກວດວ່າ supplier ຂາຍສິນຄ້ານີ້ຈິງ
    const spLink = await supplierRepo.findSupplierProduct(id, product_id);
    if (!spLink) {
      return errorResponse(
        res,
        "ຜູ້ສະໜອງນີ້ຍັງບໍ່ໄດ້ຜູກໄວ້ກັບສິນຄ້ານີ້, ກະລຸນາເພີ່ມສິນຄ້າກ່ອນ",
        400
      );
    }

    const cost = await supplierRepo.addCost({
      supplier_id: parseInt(id),
      product_id,
      cost_price,
      currency_code: currency_code || "LAK",
      effective_date,
    });

    return successResponse(res, "ເພີ່ມລາຄາຕົ້ນທຶນສຳເລັດ", cost, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/suppliers/:id/costs/:product_id
// ດຶງປະຫວັດລາຄາຕົ້ນທຶນ
// ============================================
export const getCosts = async (req, res, next) => {
  try {
    const { id, product_id } = req.params;
    const costs = await supplierRepo.findCostsBySupplierAndProduct(id, product_id);
    return successResponse(res, "ດຶງຂໍ້ມູນລາຄາຕົ້ນທຶນສຳເລັດ", costs);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/suppliers/:id/costs/:cost_id
// ============================================
export const removeCost = async (req, res, next) => {
  try {
    const { cost_id } = req.params;
    const cost = await supplierRepo.findCostById(cost_id);
    if (!cost) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລາຄາ", 404);

    await supplierRepo.removeCost(cost_id);
    return successResponse(res, "ລຶບລາຄາຕົ້ນທຶນສຳເລັດ");
  } catch (err) {
    next(err);
  }
};