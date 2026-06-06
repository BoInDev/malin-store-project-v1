import * as stockRepo from "../repositories/warehouseStock.repository.js";
import * as movementRepo from "../repositories/stockMovement.repository.js";
import * as warehouseRepo from "../repositories/warehouse.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// GET /api/stocks
// Query: ?page=1&limit=10&search=&warehouse_id=&low_stock=true
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { search = "", warehouse_id, low_stock } = req.query;

    if (!req.query.page && !req.query.limit) {
      const data = await stockRepo.findAll(warehouse_id ? parseInt(warehouse_id) : null);
      return successResponse(res, "ດຶງຂໍ້ມູນສະຕັອກສຳເລັດ", data);
    }

    const result = await stockRepo.findAllPaginated({
      limit,
      offset,
      search,
      warehouse_id: warehouse_id ? parseInt(warehouse_id) : null,
      low_stock: low_stock === "true",
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນສະຕັອກສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/stocks/:stock_id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const stock = await stockRepo.findById(req.params.stock_id);
    if (!stock) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນສະຕັອກ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", stock);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/stocks/adjust
// ປັບຍອດສະຕັອກ (Adjustment)
// Body: { warehouse_id, product_id, quantity, description }
// ============================================
export const adjustStock = async (req, res, next) => {
  try {
    const { warehouse_id, product_id, quantity, description } = req.body;

    // ກວດ warehouse
    const warehouse = await warehouseRepo.findById(warehouse_id);
    if (!warehouse) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);

    // ດຶງ stock ປັດຈຸບັນ
    const currentStock = await stockRepo.findByProductAndWarehouse(product_id, warehouse_id);
    const currentQty = currentStock ? parseFloat(currentStock.total_quantity) : 0;
    const newQty = currentQty + parseFloat(quantity);

    if (newQty < 0) {
      return errorResponse(
        res,
        `ສະຕັອກບໍ່ພຽງພໍ, ມີຢູ່ ${currentQty} ຫົວໜ່ວຍ`,
        400
      );
    }

    // Upsert stock
    const stock = await stockRepo.upsertStock(warehouse_id, product_id, quantity);

    // ບັນທຶກ movement (movement_type_id=5 = Adjustment)
    await movementRepo.create({
      product_id,
      branch_id: 1, // Default branch — ສາມາດ extend ໄດ້ຕາມ warehouse
      movement_type_id: 5,
      reference_id: null,
      quantity_change: quantity,
      balance_after: newQty,
      employee_id: req.userId,
      description: description || `ປັບຍອດສະຕັອກໂດຍ employee_id: ${req.userId}`,
    });

    return successResponse(res, "ປັບຍອດສະຕັອກສຳເລັດ", {
      stock_id: stock.stock_id,
      warehouse_id,
      product_id,
      previous_quantity: currentQty,
      adjusted_quantity: parseFloat(quantity),
      new_quantity: newQty,
    });
  } catch (err) {
    next(err);
  }
};