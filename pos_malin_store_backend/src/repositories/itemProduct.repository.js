import { Op } from "sequelize";
import db from "../models/index.js";

const {
  ItemProduct,
  ItemProductCategory,
  ItemPackType,
  ItemSaleType,
  ActiveStatus,
  ProductsSalePrice,
  VatType,
  Branch,
  WarehouseStock,
  SaleItemDetail,
} = db;

// Include ທີ່ໃຊ້ຮ່ວມ
const baseInclude = [
  { model: ItemProductCategory, as: "category" },
  { model: ItemPackType, as: "packType" },
  { model: ItemPackType, as: "basePackType" },
  { model: ItemSaleType, as: "saleType" },
  { model: ActiveStatus, as: "status" },
  { model: ProductsSalePrice, as: "salePrices", attributes: ["price_id", "selling_price", "discount_price", "branch_id"], required: false },
  { model: VatType, as: "vatType", attributes: ["vat_type_id", "vat_name", "vat_rate"] },
];

export const findAllPaginated = async ({
  limit,
  offset,
  search,
  category_id,
  status_id,
  sale_type_id,
}) => {
  const where = {};

  if (search) {
    where[Op.or] = [
      { item_name: { [Op.like]: `%${search}%` } },
      { item_code: { [Op.like]: `%${search}%` } },
      { barcode: { [Op.like]: `%${search}%` } },
    ];
  }
  if (category_id) where.item_product_category_id = category_id;
  if (status_id) where.status_id = status_id;
  if (sale_type_id) where.item_sale_type_id = sale_type_id;

  return await ItemProduct.findAndCountAll({
    where,
    limit,
    offset,
    include: baseInclude,
    order: [["item_product_id", "DESC"]],
    distinct: true,
  });
};

export const findAll = async () => {
  return await ItemProduct.findAll({
    include: baseInclude,
    order: [["item_product_id", "ASC"]],
  });
};

export const findById = async (id) => {
  return await ItemProduct.findByPk(id, {
    include: [
      ...baseInclude,
      {
        model: ProductsSalePrice,
        as: "salePrices",
        include: [{ model: Branch, as: "branch" }],
      },
    ],
  });
};

export const findByCode = async (item_code) => {
  return await ItemProduct.findOne({ where: { item_code } });
};

export const findByBarcode = async (barcode) => {
  return await ItemProduct.findOne({
    where: { barcode },
    include: baseInclude,
  });
};

export const create = async (data) => {
  return await ItemProduct.create(data);
};

export const update = async (id, data) => {
  return await ItemProduct.update(data, { where: { item_product_id: id } });
};

export const remove = async (id) => {
  return await ItemProduct.destroy({ where: { item_product_id: id } });
};

export const softDelete = async (id) => {
  return await ItemProduct.update(
    { status_id: 2 },
    { where: { item_product_id: id } }
  );
};

export const countStock = async (id) => {
  return await WarehouseStock.count({
    where: { product_id: id },
  });
};

export const countSaleHistory = async (id) => {
  return await SaleItemDetail.count({
    where: { item_product_id: id },
  });
};

// ============================================
// Sale Price
// ============================================
export const findSalePriceByProductAndBranch = async (product_id, branch_id) => {
  return await ProductsSalePrice.findOne({ where: { product_id, branch_id } });
};

export const findSalePriceById = async (price_id) => {
  return await ProductsSalePrice.findByPk(price_id);
};

export const createSalePrice = async (data) => {
  return await ProductsSalePrice.create(data);
};

export const updateSalePrice = async (price_id, data) => {
  return await ProductsSalePrice.update(data, { where: { price_id } });
};

export const deleteSalePrice = async (price_id) => {
  return await ProductsSalePrice.destroy({ where: { price_id } });
};