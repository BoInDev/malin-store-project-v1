import { Op } from "sequelize";
import db from "../models/index.js";

const { ItemPackType, ItemProduct } = db;

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.item_pack_type_name = { [Op.like]: `%${search}%` };
  }
  return await ItemPackType.findAndCountAll({
    where,
    limit,
    offset,
    order: [["item_pack_type_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await ItemPackType.findAll({ order: [["item_pack_type_id", "ASC"]] });
};

export const findById = async (id) => {
  return await ItemPackType.findByPk(id);
};

export const findByName = async (name) => {
  return await ItemPackType.findOne({
    where: { item_pack_type_name: name },
  });
};

export const create = async (data) => {
  return await ItemPackType.create(data);
};

export const update = async (id, data) => {
  return await ItemPackType.update(data, { where: { item_pack_type_id: id } });
};

export const remove = async (id) => {
  return await ItemPackType.destroy({ where: { item_pack_type_id: id } });
};

export const countProducts = async (id) => {
  return await ItemProduct.count({
    where: {
      [Op.or]: [
        { item_pack_type_id: id },
        { base_item_pack_type_id: id },
      ],
    },
  });
};
