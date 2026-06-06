import { Op } from "sequelize";
import db from "../models/index.js";

const {
  Supplier,
  SupplierProduct,
  SupplierProductCost,
  ItemProduct,
  ItemPackType,
  ItemProductCategory,
} = db;

const productInclude = {
  model: ItemProduct,
  as: "product",
  include: [
    { model: ItemPackType, as: "packType" },
    { model: ItemProductCategory, as: "category" },
  ],
};

// ============================================
// Supplier CRUD
// ============================================
export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where[Op.or] = [
      { supplier_name: { [Op.like]: `%${search}%` } },
      { supplier_code: { [Op.like]: `%${search}%` } },
      { phone_number: { [Op.like]: `%${search}%` } },
    ];
  }
  return await Supplier.findAndCountAll({
    where,
    limit,
    offset,
    order: [["supplier_id", "DESC"]],
  });
};

export const findAll = async () => {
  return await Supplier.findAll({ order: [["supplier_id", "ASC"]] });
};

export const findById = async (id) => {
  return await Supplier.findByPk(id, {
    include: [
      {
        model: SupplierProduct,
        as: "supplierProducts",
        include: [productInclude],
      },
    ],
  });
};

export const findByCode = async (supplier_code) => {
  return await Supplier.findOne({ where: { supplier_code } });
};

export const create = async (data) => {
  return await Supplier.create(data);
};

export const update = async (id, data) => {
  return await Supplier.update(data, { where: { supplier_id: id } });
};

export const remove = async (id) => {
  return await Supplier.destroy({ where: { supplier_id: id } });
};

// ============================================
// Supplier Product (link product to supplier)
// ============================================
export const findSupplierProduct = async (supplier_id, product_id) => {
  return await SupplierProduct.findOne({ where: { supplier_id, product_id } });
};

export const findSupplierProductById = async (id) => {
  return await SupplierProduct.findByPk(id, { include: [productInclude] });
};

export const addSupplierProduct = async (data) => {
  return await SupplierProduct.create(data);
};

export const updateSupplierProduct = async (id, data) => {
  return await SupplierProduct.update(data, { where: { supplier_product_id: id } });
};

export const removeSupplierProduct = async (id) => {
  return await SupplierProduct.destroy({ where: { supplier_product_id: id } });
};

// ============================================
// Supplier Product Cost
// ============================================
export const findCostsBySupplierAndProduct = async (supplier_id, product_id) => {
  return await SupplierProductCost.findAll({
    where: { supplier_id, product_id },
    order: [["effective_date", "DESC"]],
  });
};

export const findCostById = async (id) => {
  return await SupplierProductCost.findByPk(id);
};

export const addCost = async (data) => {
  return await SupplierProductCost.create(data);
};

export const removeCost = async (id) => {
  return await SupplierProductCost.destroy({ where: { cost_id: id } });
};

// ດຶງລາຄາຫຼ້າສຸດ
export const findLatestCost = async (supplier_id, product_id) => {
  return await SupplierProductCost.findOne({
    where: { supplier_id, product_id },
    order: [["effective_date", "DESC"]],
  });
};

// ============================================
// Count supplier products (FK check before delete)
// ============================================
export const countSupplierProducts = async (supplier_id) => {
  return await SupplierProduct.count({ where: { supplier_id } });
};

// ============================================
// Get all costs for a supplier (all products)
// ============================================
export const findAllCostsBySupplier = async (supplier_id) => {
  return await SupplierProductCost.findAll({
    where: { supplier_id },
    include: [{ model: ItemProduct, as: "product", include: [{ model: ItemPackType, as: "packType" }] }],
    order: [["effective_date", "DESC"]],
  });
};