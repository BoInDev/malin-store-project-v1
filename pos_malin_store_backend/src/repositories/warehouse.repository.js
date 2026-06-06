import { Op } from "sequelize";
import db from "../models/index.js";

const {
  Warehouse,
  WarehouseType,
  WarehouseControl,
  WarehouseStock,
  Employee,
  ItemProduct,
  ItemPackType,
  Branch,
} = db;

// ============================================
// Warehouse Type
// ============================================
export const findAllTypes = async () => {
  return await WarehouseType.findAll({ order: [["warehouse_type_id", "ASC"]] });
};

export const findTypeById = async (id) => {
  return await WarehouseType.findByPk(id);
};

export const findTypeByName = async (warehouse_type_name) => {
  return await WarehouseType.findOne({ where: { warehouse_type_name } });
};

export const createType = async (data) => {
  return await WarehouseType.create(data);
};

export const updateType = async (id, data) => {
  return await WarehouseType.update(data, { where: { warehouse_type_id: id } });
};

export const removeType = async (id) => {
  return await WarehouseType.destroy({ where: { warehouse_type_id: id } });
};

export const countWarehousesByType = async (warehouse_type_id) => {
  return await Warehouse.count({ where: { warehouse_type_id } });
};

// ============================================
// Warehouse
// ============================================
export const findAllPaginated = async ({ limit, offset, search, warehouse_type_id }) => {
  const where = {};
  if (search) {
    where.warehouse_name = { [Op.like]: `%${search}%` };
  }
  if (warehouse_type_id) where.warehouse_type_id = warehouse_type_id;

  return await Warehouse.findAndCountAll({
    where,
    limit,
    offset,
    include: [
      { model: WarehouseType, as: "warehouseType" },
      { model: Branch, as: "branch", attributes: ["branch_id", "branch_name"] },
    ],
    order: [["warehouse_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await Warehouse.findAll({
    include: [
      { model: WarehouseType, as: "warehouseType" },
      { model: Branch, as: "branch", attributes: ["branch_id", "branch_name"] },
    ],
    order: [["warehouse_id", "ASC"]],
  });
};

export const findById = async (id) => {
  return await Warehouse.findByPk(id, {
    include: [
      { model: WarehouseType, as: "warehouseType" },
      { model: Branch, as: "branch", attributes: ["branch_id", "branch_name"] },
      { model: Warehouse, as: "parent", attributes: ["warehouse_id", "warehouse_name", "warehouse_level"] },
      { model: Warehouse, as: "children", attributes: ["warehouse_id", "warehouse_name", "warehouse_level"] },
      {
        model: WarehouseControl,
        as: "controls",
        include: [{ model: Employee, as: "employee", attributes: { exclude: ["password"] } }],
      },
    ],
  });
};

export const findByName = async (warehouse_name) => {
  return await Warehouse.findOne({ where: { warehouse_name } });
};

export const create = async (data) => {
  return await Warehouse.create(data);
};

export const update = async (id, data) => {
  return await Warehouse.update(data, { where: { warehouse_id: id } });
};

export const remove = async (id) => {
  return await Warehouse.destroy({ where: { warehouse_id: id } });
};

export const countStocks = async (warehouse_id) => {
  return await WarehouseStock.count({ where: { warehouse_id } });
};

export const countChildren = async (warehouse_id) => {
  return await Warehouse.count({ where: { parent_warehouse_id: warehouse_id } });
};

// ============================================
// Warehouse Hierarchy
// ============================================

// Return warehouses filtered by level (e.g. only 'main' for purchase orders)
export const findByLevel = async (level) => {
  return await Warehouse.findAll({
    where: { warehouse_level: level },
    include: [{ model: WarehouseType, as: "warehouseType" }],
    order: [["warehouse_id", "ASC"]],
  });
};

// Build a nested tree of warehouses (main -> children)
export const getTree = async () => {
  const all = await Warehouse.findAll({
    include: [{ model: WarehouseType, as: "warehouseType" }],
    order: [["warehouse_id", "ASC"]],
  });

  const plain = all.map((w) => ({ ...w.toJSON(), children: [] }));
  const byId = new Map(plain.map((w) => [w.warehouse_id, w]));
  const roots = [];

  for (const w of plain) {
    if (w.parent_warehouse_id && byId.has(w.parent_warehouse_id)) {
      byId.get(w.parent_warehouse_id).children.push(w);
    } else {
      roots.push(w);
    }
  }
  return roots;
};

// Allowed source warehouses for a transfer request into `warehouseId`:
// its parent (preferred) plus any main warehouse(s).
export const getAllowedSources = async (warehouseId) => {
  const wh = await Warehouse.findByPk(warehouseId);
  if (!wh) return [];

  const where = {
    warehouse_id: { [Op.ne]: parseInt(warehouseId) },
    [Op.or]: [{ warehouse_level: "main" }],
  };
  if (wh.parent_warehouse_id) {
    where[Op.or].push({ warehouse_id: wh.parent_warehouse_id });
  }

  return await Warehouse.findAll({
    where,
    include: [{ model: WarehouseType, as: "warehouseType" }],
    order: [["warehouse_level", "ASC"], ["warehouse_id", "ASC"]],
  });
};

// ============================================
// Warehouse Control (Employee Assignment)
// ============================================
export const findControl = async (employee_id, warehouse_id) => {
  return await WarehouseControl.findOne({ where: { employee_id, warehouse_id } });
};

export const createControl = async (data) => {
  return await WarehouseControl.create(data);
};

export const removeControl = async (warehouse_control_id) => {
  return await WarehouseControl.destroy({ where: { warehouse_control_id } });
};

export const findControlById = async (warehouse_control_id) => {
  return await WarehouseControl.findByPk(warehouse_control_id);
};