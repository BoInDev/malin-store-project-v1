import { Op } from "sequelize";
import db from "../models/index.js";

const { Branch, Village, District, Province, ProductsSalePrice, StockMovement } = db;

const includeFullLocation = [
  {
    model: Village,
    as: "village",
    include: [
      { model: District, as: "district" },
      { model: Province, as: "province" },
    ],
  },
];

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.branch_name = { [Op.like]: `%${search}%` };
  }

  return await Branch.findAndCountAll({
    where,
    limit,
    offset,
    include: includeFullLocation,
    order: [["branch_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await Branch.findAll({
    include: includeFullLocation,
    order: [["branch_id", "ASC"]],
  });
};

export const findById = async (branch_id) => {
  return await Branch.findByPk(branch_id, {
    include: includeFullLocation,
  });
};

export const findByName = async (branch_name) => {
  return await Branch.findOne({ where: { branch_name } });
};

export const create = async (data) => {
  return await Branch.create(data);
};

export const update = async (branch_id, data) => {
  return await Branch.update(data, { where: { branch_id } });
};

export const remove = async (branch_id) => {
  return await Branch.destroy({ where: { branch_id } });
};

export const countRelated = async (branch_id) => {
  const [priceCount, movementCount] = await Promise.all([
    ProductsSalePrice.count({ where: { branch_id } }),
    StockMovement.count({ where: { branch_id } }),
  ]);
  return priceCount + movementCount;
};