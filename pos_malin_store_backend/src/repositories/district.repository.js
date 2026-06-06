import { Op } from "sequelize";
import db from "../models/index.js";

const { District, Province, Village } = db;

export const findAllPaginated = async ({ limit, offset, search, province_id }) => {
  const where = {};
  if (search) {
    where.district_name = { [Op.like]: `%${search}%` };
  }
  if (province_id) {
    where.province_id = province_id;
  }

  return await District.findAndCountAll({
    where,
    limit,
    offset,
    include: [{ model: Province, as: "province" }],
    order: [["district_id", "ASC"]],
  });
};

export const findAll = async (province_id) => {
  const where = {};
  if (province_id) where.province_id = province_id;

  return await District.findAll({
    where,
    include: [{ model: Province, as: "province" }],
    order: [["district_id", "ASC"]],
  });
};

export const findById = async (district_id) => {
  return await District.findByPk(district_id, {
    include: [{ model: Province, as: "province" }],
  });
};

export const findByIdWithVillages = async (district_id) => {
  return await District.findByPk(district_id, {
    include: [
      { model: Province, as: "province" },
      { model: Village, as: "villages" },
    ],
  });
};

export const findByNameInProvince = async (district_name, province_id) => {
  return await District.findOne({ where: { district_name, province_id } });
};

export const create = async (data) => {
  return await District.create(data);
};

export const update = async (district_id, data) => {
  return await District.update(data, { where: { district_id } });
};

export const remove = async (district_id) => {
  return await District.destroy({ where: { district_id } });
};

export const countVillages = async (district_id) => {
  return await Village.count({ where: { district_id } });
};