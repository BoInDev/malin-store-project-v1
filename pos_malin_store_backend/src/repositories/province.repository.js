import { Op } from "sequelize";
import db from "../models/index.js";

const { Province, District } = db;

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.province_name = { [Op.like]: `%${search}%` };
  }

  return await Province.findAndCountAll({
    where,
    limit,
    offset,
    order: [["province_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await Province.findAll({ order: [["province_id", "ASC"]] });
};

export const findById = async (province_id) => {
  return await Province.findByPk(province_id);
};

export const findByIdWithDistricts = async (province_id) => {
  return await Province.findByPk(province_id, {
    include: [{ model: District, as: "districts" }],
  });
};

export const findByName = async (province_name) => {
  return await Province.findOne({ where: { province_name } });
};

export const create = async (data) => {
  return await Province.create(data);
};

export const update = async (province_id, data) => {
  return await Province.update(data, { where: { province_id } });
};

export const remove = async (province_id) => {
  return await Province.destroy({ where: { province_id } });
};

export const countDistricts = async (province_id) => {
  return await District.count({ where: { province_id } });
};