import { Op } from "sequelize";
import db from "../models/index.js";

const {
  WarehouseStock,
  Warehouse,
  ItemProduct,
  ItemPackType,
  ItemProductCategory,
  ActiveStatus,
} = db;

// Include ສຳລັບ stock
const stockInclude = [
  {
    model: Warehouse,
    as: "warehouse",
  },
  {
    model: ItemProduct,
    as: "product",
    include: [
      { model: ItemPackType, as: "packType" },
      { model: ItemProductCategory, as: "category" },
      { model: ActiveStatus, as: "status" },
    ],
  },
];

export const findAllPaginated = async ({
  limit,
  offset,
  search,
  warehouse_id,
  low_stock,
}) => {
  const where = {};
  if (warehouse_id) where.warehouse_id = warehouse_id;

  const productWhere = {};
  if (search) {
    productWhere[Op.or] = [
      { item_name: { [Op.like]: `%${search}%` } },
      { item_code: { [Op.like]: `%${search}%` } },
      { barcode: { [Op.like]: `%${search}%` } },
    ];
  }

  // low_stock: use per-product min_stock_alert if configured (> 0),
  // fall back to qty < 10 for products that haven't set a threshold yet
  const havingClause = low_stock
    ? db.sequelize.literal(
        "`tb_warehouse_stock`.`total_quantity` > 0 AND (" +
        "  (`product`.`min_stock_alert` > 0 AND `tb_warehouse_stock`.`total_quantity` <= `product`.`min_stock_alert`)" +
        "  OR (`product`.`min_stock_alert` = 0 AND `tb_warehouse_stock`.`total_quantity` < 10)" +
        ")"
      )
    : undefined;

  return await WarehouseStock.findAndCountAll({
    where: havingClause ? { ...where, [Op.and]: havingClause } : where,
    limit,
    offset,
    include: [
      { model: Warehouse, as: "warehouse" },
      {
        model: ItemProduct,
        as: "product",
        where: Object.keys(productWhere).length ? productWhere : undefined,
        include: [
          { model: ItemPackType, as: "packType" },
          { model: ItemProductCategory, as: "category" },
        ],
      },
    ],
    order: [["total_quantity", "ASC"]],
    distinct: true,
  });
};

export const findAll = async (warehouse_id) => {
  const where = {};
  if (warehouse_id) where.warehouse_id = warehouse_id;

  return await WarehouseStock.findAll({
    where,
    include: stockInclude,
    order: [["total_quantity", "ASC"]],
  });
};

export const findById = async (stock_id) => {
  return await WarehouseStock.findByPk(stock_id, { include: stockInclude });
};

export const findByProductAndWarehouse = async (product_id, warehouse_id) => {
  return await WarehouseStock.findOne({
    where: { product_id, warehouse_id },
    include: stockInclude,
  });
};

export const upsertStock = async (warehouse_id, product_id, quantity_change) => {
  // ຊອກຫາ stock ທີ່ມີຢູ່
  let stock = await WarehouseStock.findOne({
    where: { warehouse_id, product_id },
  });

  if (stock) {
    // Update ຍອດ
    const newQty = parseFloat(stock.total_quantity) + parseFloat(quantity_change);
    await WarehouseStock.update(
      { total_quantity: newQty },
      { where: { stock_id: stock.stock_id } }
    );
    stock = await WarehouseStock.findOne({ where: { warehouse_id, product_id } });
  } else {
    // Create ໃໝ່
    stock = await WarehouseStock.create({
      warehouse_id,
      product_id,
      total_quantity: parseFloat(quantity_change),
    });
  }

  return stock;
};

export const setStock = async (stock_id, total_quantity) => {
  return await WarehouseStock.update({ total_quantity }, { where: { stock_id } });
};