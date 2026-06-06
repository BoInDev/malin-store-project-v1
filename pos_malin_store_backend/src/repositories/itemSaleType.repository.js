import { Op } from "sequelize";
import db from "../models/index.js";

const { ItemSaleType, ItemProduct } = db;

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.item_sale_type_name = { [Op.like]: `%${search}%` };
  }
  return await ItemSaleType.findAndCountAll({
    where,
    limit,
    offset,
    order: [["item_sale_type_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await ItemSaleType.findAll({ order: [["item_sale_type_id", "ASC"]] });
};

export const findById = async (id) => {
  return await ItemSaleType.findByPk(id);
};

export const findByName = async (name) => {
  return await ItemSaleType.findOne({
    where: { item_sale_type_name: name },
  });
};

export const create = async (data) => {
  return await ItemSaleType.create(data);
};

export const update = async (id, data) => {
  return await ItemSaleType.update(data, { where: { item_sale_type_id: id } });
};

export const remove = async (id) => {
  return await ItemSaleType.destroy({ where: { item_sale_type_id: id } });
};

export const countProducts = async (id) => {
  return await ItemProduct.count({ where: { item_sale_type_id: id } });
};
