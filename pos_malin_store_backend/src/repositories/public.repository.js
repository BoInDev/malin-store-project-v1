import { Op } from "sequelize";
import {
  ItemProduct,
  ItemProductCategory,
  ItemPackType,
  ProductsSalePrice,
  Branch,
  WarehouseStock,
} from "../models/index.js";

// ============================================
// Public Products
// ============================================
export const getPublicProducts = async ({
  page = 1,
  limit = 12,
  search,
  category_id,
  sortBy = "newest",
} = {}) => {
  const offset = (page - 1) * limit;
  const where = { status_id: 1 };

  if (search) {
    where[Op.or] = [
      { item_name: { [Op.like]: `%${search}%` } },
      { item_code: { [Op.like]: `%${search}%` } },
      { barcode: { [Op.like]: `%${search}%` } },
    ];
  }

  if (category_id) {
    where.item_product_category_id = category_id;
  }

  let order = [["item_product_id", "DESC"]];
  if (sortBy === "name") order = [["item_name", "ASC"]];
  if (sortBy === "oldest") order = [["item_product_id", "ASC"]];

  const { count, rows } = await ItemProduct.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order,
    subQuery: false,
    distinct: true,
    include: [
      {
        model: ItemProductCategory,
        as: "category",
        attributes: ["item_product_category_id", "item_product_category_name"],
      },
      {
        model: ItemPackType,
        as: "packType",
        attributes: ["item_pack_type_id", "item_pack_type_name"],
      },
      {
        model: ProductsSalePrice,
        as: "salePrices",
        attributes: ["price_id", "selling_price", "discount_price", "branch_id"],
        required: false,
      },
    ],
  });

  return {
    data: rows,
    pagination: {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      limit: parseInt(limit),
    },
  };
};

// ============================================
// Public Product Detail
// ============================================
export const getPublicProductById = async (id) => {
  return await ItemProduct.findOne({
    where: {
      item_product_id: id,
      status_id: 1,
    },
    include: [
      {
        model: ItemProductCategory,
        as: "category",
        attributes: ["item_product_category_id", "item_product_category_name"],
      },
      {
        model: ItemPackType,
        as: "packType",
        attributes: ["item_pack_type_id", "item_pack_type_name"],
      },
      {
        model: ProductsSalePrice,
        as: "salePrices",
        attributes: ["price_id", "selling_price", "discount_price", "branch_id"],
        required: false,
      },
    ],
  });
};

// ============================================
// Public Categories
// ============================================
export const getPublicCategories = async ({ limit } = {}) => {
  const options = {
    order: [["item_product_category_name", "ASC"]],
  };
  if (limit) options.limit = parseInt(limit);
  return await ItemProductCategory.findAll(options);
};

// ============================================
// Public Featured Products
// ============================================
export const getFeaturedProducts = async ({ limit = 8 } = {}) => {
  return await ItemProduct.findAll({
    where: { status_id: 1 },
    limit: parseInt(limit),
    order: [["item_product_id", "DESC"]],
    include: [
      {
        model: ItemProductCategory,
        as: "category",
        attributes: ["item_product_category_id", "item_product_category_name"],
      },
      {
        model: ItemPackType,
        as: "packType",
        attributes: ["item_pack_type_id", "item_pack_type_name"],
      },
      {
        model: ProductsSalePrice,
        as: "salePrices",
        attributes: ["price_id", "selling_price"],
        required: false,
      },
    ],
  });
};

// ============================================
// Get product by barcode (public)
// ============================================
export const getProductByBarcode = async (barcode) => {
  return await ItemProduct.findOne({
    where: { barcode, status_id: 1 },
    include: [
      { model: ItemProductCategory, as: "category" },
      { model: ItemPackType, as: "packType" },
      {
        model: ProductsSalePrice,
        as: "salePrices",
        attributes: ["price_id", "selling_price", "discount_price", "branch_id"],
        required: false,
      },
    ],
  });
};

// ============================================
// Get all branches (public)
// ============================================
export const getPublicBranches = async () => {
  return await Branch.findAll({
    attributes: ["branch_id", "branch_name", "village_id"],
    order: [["branch_name", "ASC"]],
  });
};