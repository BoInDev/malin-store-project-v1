import { Op } from "sequelize";
import db from "../models/index.js";

const {
  StockMovement, ItemProduct, Branch, MovementType, Employee,
  ItemPackType, Warehouse,
} = db;

const movementInclude = [
  { model: ItemProduct, as: "product", attributes: ["item_product_id", "item_name", "item_code"] },
  { model: Branch,      as: "branch",  attributes: ["branch_id", "branch_name"] },
  { model: MovementType,as: "movementType" },
  { model: Employee,    as: "employee",  attributes: ["employee_id", "first_name", "last_name"] },
  { model: Warehouse,   as: "fromWarehouse", attributes: ["warehouse_id", "warehouse_name"], required: false },
  { model: Warehouse,   as: "toWarehouse",   attributes: ["warehouse_id", "warehouse_name"], required: false },
  { model: Employee,    as: "performer",     attributes: ["employee_id", "first_name", "last_name"], required: false },
];

// ============================================================
// ⭐ logMovement — ໃຊ້ໃນທຸກບ່ອນທີ່ stock ປ່ຽນ
// ============================================================
export const logMovement = async ({
  itemProductId,
  movementType,       // 'sale-out' | 'purchase-in' | 'transfer-out' | 'transfer-in' | 'count-adjust' ...
  quantity,           // always positive
  fromWarehouseId = null,
  toWarehouseId   = null,
  referenceType   = null,  // 'sale' | 'request' | 'purchase' | 'stock_take' | 'adjustment'
  referenceId     = null,
  referenceNumber = null,
  unitCost        = 0,
  balanceBefore   = 0,
  balanceAfter    = 0,
  performedBy     = null,
  branchId        = null,
  notes           = null,
}, transaction = null) => {
  try {
    const year = new Date().getFullYear();
    const last = await StockMovement.findOne({
      where: { movement_number: { [Op.like]: `MOV-${year}-%` } },
      order: [["movement_id", "DESC"]],
      attributes: ["movement_id", "movement_number"],
      transaction,
    });
    const seq = last ? (parseInt(last.movement_number?.split("-")[2] || 0) + 1) : 1;
    const movement_number = `MOV-${year}-${String(seq).padStart(4, "0")}`;

    const isPositive = [
      "purchase-in","transfer-in","adjustment-in","return-in","count-adjust",
    ].includes(movementType);
    const quantity_change = isPositive ? Math.abs(quantity) : -Math.abs(quantity);

    let movement_type_id = null;
    try {
      const mt = await MovementType.findOne({
        where: { is_positive: isPositive ? 1 : 0 },
        order: [["movement_type_id", "ASC"]],
        transaction,
      });
      if (mt) movement_type_id = mt.movement_type_id;
    } catch (_) {}

    return await StockMovement.create({
      movement_number,
      product_id:        itemProductId,
      branch_id:         branchId || 1,
      movement_type_id,
      movement_type:     movementType,
      from_warehouse_id: fromWarehouseId,
      to_warehouse_id:   toWarehouseId,
      reference_type:    referenceType,
      reference_id:      referenceId,
      reference_number:  referenceNumber,
      unit_cost:         unitCost,
      total_value:       Math.abs(quantity) * parseFloat(unitCost || 0),
      balance_before:    balanceBefore,
      balance_after:     balanceAfter,
      quantity_change,
      employee_id:       performedBy,
      performed_by:      performedBy,
      notes,
      description:       `${movementType}|${referenceNumber || referenceId || ""}`,
    }, { transaction });
  } catch (err) {
    console.warn("⚠️  logMovement skipped:", err.message);
    return null;
  }
};

// ============================================================
// List with filters
// ============================================================
export const findAllPaginated = async ({
  limit, offset,
  product_id, branch_id, movement_type_id, movement_type,
  warehouse_id, reference_type, date_from, date_to,
}) => {
  const where = {};
  if (product_id)       where.product_id = product_id;
  if (branch_id)        where.branch_id = branch_id;
  if (movement_type_id) where.movement_type_id = movement_type_id;
  if (movement_type)    where.movement_type = { [Op.like]: `%${movement_type}%` };
  if (reference_type)   where.reference_type = reference_type;
  if (warehouse_id) {
    where[Op.or] = [
      { from_warehouse_id: warehouse_id },
      { to_warehouse_id: warehouse_id },
    ];
  }
  if (date_from || date_to) {
    where.created_at = {};
    if (date_from) where.created_at[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.created_at[Op.lte] = end;
    }
  }

  return StockMovement.findAndCountAll({
    where, limit, offset,
    include: movementInclude,
    order: [["movement_id", "DESC"]],
    distinct: true,
  });
};

export const findAllTypes = async () =>
  db.MovementType.findAll({ order: [["movement_type_id", "ASC"]] });

export const create = async (data) => StockMovement.create(data);

export const findById = async (id) =>
  StockMovement.findByPk(id, { include: movementInclude });

export const findByProduct = async (productId, { limit = 50, offset = 0 } = {}) =>
  StockMovement.findAndCountAll({
    where: { product_id: productId },
    include: movementInclude,
    order: [["movement_id", "DESC"]],
    limit, offset,
    distinct: true,
  });

export const findByReference = async (referenceType, referenceId) =>
  StockMovement.findAll({
    where: { reference_type: referenceType, reference_id: referenceId },
    include: movementInclude,
    order: [["movement_id", "ASC"]],
  });
