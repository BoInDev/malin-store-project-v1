import { Op } from "sequelize";
import db from "../models/index.js";

const { ItemProductCategory, ItemProduct } = db;

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.item_product_category_name = { [Op.like]: `%${search}%` };
  }
  return await ItemProductCategory.findAndCountAll({
    where,
    limit,
    offset,
    order: [["item_product_category_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await ItemProductCategory.findAll({
    order: [["item_product_category_id", "ASC"]],
  });
};

export const findById = async (id) => {
  return await ItemProductCategory.findByPk(id);
};

export const findByName = async (name) => {
  return await ItemProductCategory.findOne({
    where: { item_product_category_name: name },
  });
};

export const create = async (data) => {
  return await ItemProductCategory.create(data);
};

export const update = async (id, data) => {
  return await ItemProductCategory.update(data, {
    where: { item_product_category_id: id },
  });
};

export const remove = async (id) => {
  return await ItemProductCategory.destroy({
    where: { item_product_category_id: id },
  });
};

export const countProducts = async (id) => {
  return await ItemProduct.count({ where: { item_product_category_id: id } });
};