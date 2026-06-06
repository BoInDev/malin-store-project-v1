import * as warehouseRepo from "../repositories/warehouse.repository.js";
import * as stockRepo from "../repositories/warehouseStock.repository.js";
import * as movementRepo from "../repositories/stockMovement.repository.js";
import * as employeeRepo from "../repositories/employee.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

// ============================================
// Warehouse Type CRUD
// ============================================

export const getAllTypes = async (req, res, next) => {
  try {
    const data = await warehouseRepo.findAllTypes();
    return successResponse(res, "ດຶງຂໍ້ມູນປະເພດຄັງສຳເລັດ", data);
  } catch (err) {
    next(err);
  }
};

export const createType = async (req, res, next) => {
  try {
    const { warehouse_type_name } = req.body;

    const exists = await warehouseRepo.findTypeByName(warehouse_type_name);
    if (exists) return errorResponse(res, "ຊື່ປະເພດຄັງນີ້ມີໃນລະບົບແລ້ວ", 409);

    const item = await warehouseRepo.createType({ warehouse_type_name });
    return successResponse(res, "ເພີ່ມປະເພດຄັງສຳເລັດ", item, 201);
  } catch (err) {
    next(err);
  }
};

export const updateType = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { warehouse_type_name } = req.body;

    const item = await warehouseRepo.findTypeById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຄັງ", 404);

    const exists = await warehouseRepo.findTypeByName(warehouse_type_name);
    if (exists && exists.warehouse_type_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ປະເພດຄັງນີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    await warehouseRepo.updateType(id, { warehouse_type_name });
    const updated = await warehouseRepo.findTypeById(id);
    return successResponse(res, "ແກ້ໄຂປະເພດຄັງສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

export const removeType = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await warehouseRepo.findTypeById(id);
    if (!item) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຄັງ", 404);

    const used = await warehouseRepo.countWarehousesByType(id);
    if (used > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກມີຄັງສິນຄ້າ ${used} ຄັງໃຊ້ປະເພດນີ້ຢູ່`,
        409
      );
    }

    await warehouseRepo.removeType(id);
    return successResponse(res, "ລຶບປະເພດຄັງສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// Warehouse CRUD
// ============================================

export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search || "";
    const warehouse_type_id = req.query.warehouse_type_id
      ? parseInt(req.query.warehouse_type_id)
      : null;

    if (!req.query.page && !req.query.limit) {
      const data = await warehouseRepo.findAll();
      return successResponse(res, "ດຶງຂໍ້ມູນຄັງສິນຄ້າສຳເລັດ", data);
    }

    const result = await warehouseRepo.findAllPaginated({
      limit,
      offset,
      search,
      warehouse_type_id,
    });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນຄັງສິນຄ້າສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};

// GET /api/warehouses/tree — nested hierarchy (main -> children)
export const getTree = async (req, res, next) => {
  try {
    const tree = await warehouseRepo.getTree();
    return successResponse(res, "ດຶງໂຄງສ້າງຄັງສຳເລັດ", tree);
  } catch (err) {
    next(err);
  }
};

// GET /api/warehouses/by-level/:level — e.g. only 'main' for purchase orders
export const getByLevel = async (req, res, next) => {
  try {
    const { level } = req.params;
    if (!["main", "branch", "shop"].includes(level)) {
      return errorResponse(res, "ລະດັບຄັງບໍ່ຖືກຕ້ອງ", 400);
    }
    const data = await warehouseRepo.findByLevel(level);
    return successResponse(res, "ດຶງຂໍ້ມູນຄັງສຳເລັດ", data);
  } catch (err) {
    next(err);
  }
};

// GET /api/warehouses/:id/allowed-sources — valid transfer sources for a shop
export const getAllowedSources = async (req, res, next) => {
  try {
    const data = await warehouseRepo.getAllowedSources(req.params.id);
    return successResponse(res, "ດຶງຄັງຕົ້ນທາງສຳເລັດ", data);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const warehouse = await warehouseRepo.findById(req.params.id);
    if (!warehouse) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", warehouse);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const {
      warehouse_name,
      warehouse_type_id,
      warehouse_level,
      parent_warehouse_id,
      branch_id,
      min_stock_level,
    } = req.body;

    // ກວດຊື່ຊ້ຳ
    const exists = await warehouseRepo.findByName(warehouse_name);
    if (exists) return errorResponse(res, "ຊື່ຄັງສິນຄ້ານີ້ມີໃນລະບົບແລ້ວ", 409);

    // ກວດ type
    const type = await warehouseRepo.findTypeById(warehouse_type_id);
    if (!type) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຄັງ", 404);

    const level = warehouse_level || "shop";

    // ກວດ parent (main ບໍ່ຄວນມີ parent; ອື່ນໆ parent ຕ້ອງມີຢູ່ຈິງ)
    let parentId = parent_warehouse_id || null;
    if (level === "main") {
      parentId = null;
    } else if (parentId) {
      const parent = await warehouseRepo.findById(parentId);
      if (!parent) return errorResponse(res, "ບໍ່ພົບຄັງແມ່ (parent)", 404);
    }

    const warehouse = await warehouseRepo.create({
      warehouse_name,
      warehouse_type_id,
      warehouse_level: level,
      parent_warehouse_id: parentId,
      branch_id: branch_id || null,
      min_stock_level: min_stock_level ?? 10,
      is_main: level === "main" ? 1 : 0,
      add_by: req.userId,
    });

    const created = await warehouseRepo.findById(warehouse.warehouse_id);
    return successResponse(res, "ເພີ່ມຄັງສິນຄ້າສຳເລັດ", created, 201);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      warehouse_name,
      warehouse_type_id,
      warehouse_level,
      parent_warehouse_id,
      branch_id,
      min_stock_level,
    } = req.body;

    const warehouse = await warehouseRepo.findById(id);
    if (!warehouse) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);

    const exists = await warehouseRepo.findByName(warehouse_name);
    if (exists && exists.warehouse_id !== parseInt(id)) {
      return errorResponse(res, "ຊື່ຄັງສິນຄ້ານີ້ມີໃນລະບົບແລ້ວ", 409);
    }

    const type = await warehouseRepo.findTypeById(warehouse_type_id);
    if (!type) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນປະເພດຄັງ", 404);

    const patch = { warehouse_name, warehouse_type_id, branch_id: branch_id ?? null };

    if (warehouse_level !== undefined) {
      patch.warehouse_level = warehouse_level;
      patch.is_main = warehouse_level === "main" ? 1 : 0;
    }
    if (min_stock_level !== undefined) patch.min_stock_level = min_stock_level;

    if (parent_warehouse_id !== undefined || warehouse_level === "main") {
      let parentId =
        warehouse_level === "main" ? null : parent_warehouse_id || null;
      // ປ້ອງກັນການເປັນ parent ຂອງຕົນເອງ
      if (parentId && parseInt(parentId) === parseInt(id)) {
        return errorResponse(res, "ຄັງບໍ່ສາມາດເປັນຄັງແມ່ຂອງຕົນເອງໄດ້", 400);
      }
      if (parentId) {
        const parent = await warehouseRepo.findById(parentId);
        if (!parent) return errorResponse(res, "ບໍ່ພົບຄັງແມ່ (parent)", 404);
      }
      patch.parent_warehouse_id = parentId;
    }

    await warehouseRepo.update(id, patch);
    const updated = await warehouseRepo.findById(id);
    return successResponse(res, "ແກ້ໄຂຄັງສິນຄ້າສຳເລັດ", updated);
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const warehouse = await warehouseRepo.findById(id);
    if (!warehouse) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);

    const stockCount = await warehouseRepo.countStocks(id);
    if (stockCount > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກຄັງນີ້ມີຂໍ້ມູນສະຕັອກ ${stockCount} ລາຍການຢູ່`,
        409
      );
    }

    const childCount = await warehouseRepo.countChildren(id);
    if (childCount > 0) {
      return errorResponse(
        res,
        `ບໍ່ສາມາດລຶບໄດ້ ເນື່ອງຈາກຄັງນີ້ມີຄັງລູກ ${childCount} ຄັງຢູ່`,
        409
      );
    }

    await warehouseRepo.remove(id);
    return successResponse(res, "ລຶບຄັງສິນຄ້າສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// Warehouse Control — Assign / Remove Employee
// POST /api/warehouses/:id/employees
// DELETE /api/warehouses/:id/employees/:control_id
// ============================================

export const assignEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { employee_id } = req.body;

    const warehouse = await warehouseRepo.findById(id);
    if (!warehouse) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);

    const employee = await employeeRepo.findById(employee_id);
    if (!employee) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະນັກງານ", 404);

    // ກວດຊ້ຳ
    const exists = await warehouseRepo.findControl(employee_id, id);
    if (exists) return errorResponse(res, "ພະນັກງານນີ້ຮັບຜິດຊອບຄັງນີ້ຢູ່ແລ້ວ", 409);

    const control = await warehouseRepo.createControl({
      employee_id,
      warehouse_id: parseInt(id),
    });

    return successResponse(res, "ມອບໝາຍພະນັກງານສຳເລັດ", control, 201);
  } catch (err) {
    next(err);
  }
};

export const removeEmployee = async (req, res, next) => {
  try {
    const { control_id } = req.params;

    const control = await warehouseRepo.findControlById(control_id);
    if (!control) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ", 404);

    await warehouseRepo.removeControl(control_id);
    return successResponse(res, "ຍົກເລີກການມອບໝາຍສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// Warehouse Stock
// GET /api/warehouses/:id/stocks
// ============================================

export const getWarehouseStocks = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page, limit, offset } = getPagination(req.query);
    const { search = "", low_stock } = req.query;

    const warehouse = await warehouseRepo.findById(id);
    if (!warehouse) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);

    if (!req.query.page && !req.query.limit) {
      const data = await stockRepo.findAll(parseInt(id));
      return successResponse(res, "ດຶງຂໍ້ມູນສະຕັອກສຳເລັດ", data);
    }

    const result = await stockRepo.findAllPaginated({
      limit,
      offset,
      search,
      warehouse_id: parseInt(id),
      low_stock: low_stock === "true",
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນສະຕັອກສຳເລັດ", data, pagination);
  } catch (err) {
    next(err);
  }
};