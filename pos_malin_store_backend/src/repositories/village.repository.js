import { Op } from "sequelize";
import db from "../models/index.js";

const { Village, District, Province, Branch } = db;

export const findAllPaginated = async ({ limit, offset, search, district_id, province_id }) => {
  const where = {};
  if (search) {
    where.village_name = { [Op.like]: `%${search}%` };
  }
  if (district_id) where.district_id = district_id;
  if (province_id) where.province_id = province_id;

  return await Village.findAndCountAll({
    where,
    limit,
    offset,
    include: [
      { model: District, as: "district" },
      { model: Province, as: "province" },
    ],
    order: [["village_id", "ASC"]],
  });
};

export const findAll = async (district_id, province_id) => {
  const where = {};
  if (district_id) where.district_id = district_id;
  if (province_id) where.province_id = province_id;

  return await Village.findAll({
    where,
    include: [
      { model: District, as: "district" },
      { model: Province, as: "province" },
    ],
    order: [["village_id", "ASC"]],
  });
};

export const findById = async (village_id) => {
  return await Village.findByPk(village_id, {
    include: [
      { model: District, as: "district" },
      { model: Province, as: "province" },
    ],
  });
};

export const findByNameInDistrict = async (village_name, district_id) => {
  return await Village.findOne({ where: { village_name, district_id } });
};

export const create = async (data) => {
  return await Village.create(data);
};

export const update = async (village_id, data) => {
  return await Village.update(data, { where: { village_id } });
};

export const remove = async (village_id) => {
  return await Village.destroy({ where: { village_id } });
};

export const countBranches = async (village_id) => {
  return await Branch.count({ where: { village_id } });
};