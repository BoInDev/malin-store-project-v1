import * as productRepo from "../repositories/itemProduct.repository.js";
import * as branchRepo from "../repositories/branch.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";
import fs from "fs";
import path from "path";

// ============================================
// GET /api/products
// Query: ?page=1&limit=10&search=&category_id=&status_id=&sale_type_id=
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { search = "", category_id, status_id, sale_type_id } = req.query;

    if (!req.query.page && !req.query.limit) {
      const data = await productRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນສິນຄ້າສຳເລັດ", attachImageUrl(data, req));
    }

    const result = await productRepo.findAllPaginated({
      limit,
      offset,
      search,
      category_id: category_id ? parseInt(category_id) : null,
      status_id: status_id ? parseInt(status_id) : null,
      sale_type_id: sale_type_id ? parseInt(sale_type_id) : null,
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(
      res,
      "ດຶງຂໍ້ມູນສິນຄ້າສຳເລັດ",
      attachImageUrl(data, req),
      pagination
    );
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/products/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const product = await productRepo.findById(req.params.id);
    if (!product) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສິນຄ້າ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", attachImageUrl([product], req)[0]);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/products/barcode/:barcode
// (ໃຊ້ສຳລັບ POS scan barcode)
// ============================================
export const getByBarcode = async (req, res, next) => {
  try {
    const product = await productRepo.findByBarcode(req.params.barcode);
    if (!product) return errorResponse(res, "ບໍ່ພົບສິນຄ້າຈາກ Barcode ນີ້", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", attachImageUrl([product], req)[0]);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/products
// FormData: { item_name, item_code, barcode, ... image }
// ============================================
export const create = async (req, res, next) => {
  try {
    const {
      item_name,
      item_code,
      barcode,
      item_product_category_id,
      item_pack_type_id,
      base_item_pack_type_id,
      item_value_per_pack,
      item_sale_type_id,
      status_id,
    } = req.body;

    // ກວດ item_code ຊ້ຳ
    if (item_code) {
      const existsCode = await productRepo.findByCode(item_code);
      if (existsCode) {
        if (req.file) deleteUploadedFile(req.file.path);
        return errorResponse(res, "ລະຫັດສິນຄ້ານີ້ມີໃນລະບົບແລ້ວ", 409);
      }
    }

    // ກວດ barcode ຊ້ຳ
    if (barcode) {
      const existsBarcode = await productRepo.findByBarcode(barcode);
      if (existsBarcode) {
        if (req.file) deleteUploadedFile(req.file.path);
        return errorResponse(res, "Barcode ນີ້ມີໃນລະບົບແລ້ວ", 409);
      }
    }

    const productData = {
      item_name,
      item_code: item_code || null,
      barcode: barcode || null,
      item_product_category_id: item_product_category_id || null,
      item_pack_type_id,
      base_item_pack_type_id,
      item_value_per_pack: item_value_per_pack || 1,
      item_sale_type_id,
      status_id: status_id || 1,
      add_by: req.userId,
    };

    if (req.file) productData.image = req.file.filename;

    const product = await productRepo.create(productData);
    const created = await productRepo.findById(product.item_product_id);

    return successResponse(res, "ເພີ່ມສິນຄ້າສຳເລັດ", attachImageUrl([created], req)[0], 201);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
};

// ============================================
// PUT /api/products/:id
// ============================================
export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      item_name,
      item_code,
      barcode,
      item_product_category_id,
      item_pack_type_id,
      base_item_pack_type_id,
      item_value_per_pack,
      item_sale_type_id,
      status_id,
    } = req.body;

    const product = await productRepo.findById(id);
    if (!product) {
      if (req.file) deleteUploadedFile(req.file.path);
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສິນຄ້າ", 404);
    }

    // ກວດ item_code ຊ້ຳ (ຍົກເວັ້ນຕົວເອງ)
    if (item_code) {
      const existsCode = await productRepo.findByCode(item_code);
      if (existsCode && existsCode.item_product_id !== parseInt(id)) {
        if (req.file) deleteUploadedFile(req.file.path);
        return errorResponse(res, "ລະຫັດສິນຄ້ານີ້ມີໃນລະບົບແລ້ວ", 409);
      }
    }

    // ກວດ barcode ຊ້ຳ (ຍົກເວັ້ນຕົວເອງ)
    if (barcode) {
      const existsBarcode = await productRepo.findByBarcode(barcode);
      if (existsBarcode && existsBarcode.item_product_id !== parseInt(id)) {
        if (req.file) deleteUploadedFile(req.file.path);
        return errorResponse(res, "Barcode ນີ້ມີໃນລະບົບແລ້ວ", 409);
      }
    }

    const { min_stock_alert } = req.body;

    const updateData = {
      item_name,
      item_code: item_code || null,
      barcode: barcode || null,
      item_product_category_id: item_product_category_id || null,
      item_pack_type_id,
      base_item_pack_type_id,
      item_value_per_pack: item_value_per_pack || 1,
      item_sale_type_id,
      min_stock_alert: min_stock_alert !== undefined ? parseFloat(min_stock_alert) : 0,
      status_id: status_id || product.status_id,
    };

    if (req.file) {
      if (product.image) {
        deleteUploadedFile(path.join("public/uploads/products", product.image));
      }
      updateData.image = req.file.filename;
    }

    await productRepo.update(id, updateData);
    const updated = await productRepo.findById(id);

    return successResponse(res, "ແກ້ໄຂສິນຄ້າສຳເລັດ", attachImageUrl([updated], req)[0]);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
};

// ============================================
// DELETE /api/products/:id
// - ມີ stock ຫຼື sale history → soft delete (status_id=2)
// - ບໍ່ມີ → hard delete + ລຶບຮູບ
// ============================================
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productRepo.findById(id);
    if (!product) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສິນຄ້າ", 404);

    const [stockCount, saleCount] = await Promise.all([
      productRepo.countStock(id),
      productRepo.countSaleHistory(id),
    ]);

    if (stockCount > 0 || saleCount > 0) {
      // Soft delete — ປ່ຽນ status ເປັນ inactive
      await productRepo.softDelete(id);
      return successResponse(res, "ປ່ຽນສະຖານະສິນຄ້າເປັນ Inactive ສຳເລັດ (ມີຂໍ້ມູນຜູກພັນຢູ່)");
    }

    // Hard delete — ລຶບຂໍ້ມູນ + ຮູບ
    if (product.image) {
      deleteUploadedFile(path.join("public/uploads/products", product.image));
    }
    await productRepo.remove(id);
    return successResponse(res, "ລຶບສິນຄ້າສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/products/:id/sale-prices
// Body: { branch_id, selling_price, discount_price, effective_date_from, effective_date_to }
// ============================================
export const addSalePrice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { branch_id, selling_price, discount_price, effective_date_from, effective_date_to } =
      req.body;

    const product = await productRepo.findById(id);
    if (!product) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສິນຄ້າ", 404);

    const branch = await branchRepo.findById(branch_id);
    if (!branch) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສາຂາ", 404);

    // ກວດຊ້ຳ product + branch
    const exists = await productRepo.findSalePriceByProductAndBranch(id, branch_id);
    if (exists) return errorResponse(res, "ມີລາຄາຂາຍຂອງສາຂານີ້ແລ້ວ, ກະລຸນາແກ້ໄຂແທນ", 409);

    const price = await productRepo.createSalePrice({
      product_id: id,
      branch_id,
      selling_price,
      discount_price: discount_price || 0,
      effective_date_from: effective_date_from || null,
      effective_date_to: effective_date_to || null,
      created_by: req.userId,
    });

    return successResponse(res, "ເພີ່ມລາຄາຂາຍສຳເລັດ", price, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/products/:id/sale-prices/:price_id
// ============================================
export const updateSalePrice = async (req, res, next) => {
  try {
    const { price_id } = req.params;
    const { selling_price, discount_price, effective_date_from, effective_date_to } = req.body;

    const price = await productRepo.findSalePriceById(price_id);
    if (!price) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລາຄາ", 404);

    await productRepo.updateSalePrice(price_id, {
      selling_price,
      discount_price: discount_price || 0,
      effective_date_from: effective_date_from || null,
      effective_date_to: effective_date_to || null,
    });

    const updated = await productRepo.findSalePriceById(price_id);
    return successResponse(res, "ແກ້ໄຂລາຄາຂາຍສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

// ============================================
// DELETE /api/products/:id/sale-prices/:price_id
// ============================================
export const deleteSalePrice = async (req, res, next) => {
  try {
    const { price_id } = req.params;

    const price = await productRepo.findSalePriceById(price_id);
    if (!price) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລາຄາ", 404);

    await productRepo.deleteSalePrice(price_id);
    return successResponse(res, "ລຶບລາຄາຂາຍສຳເລັດ");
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
      obj.image_url = `${appPath}/uploads/products/${obj.image}`;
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