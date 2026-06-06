import { Op } from "sequelize";
import db from "../models/index.js";

const { Depart, Employee } = db;

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.depart_name = { [Op.like]: `%${search}%` };
  }

  return await Depart.findAndCountAll({
    where,
    limit,
    offset,
    order: [["depart_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await Depart.findAll({ order: [["depart_id", "ASC"]] });
};

export const findById = async (depart_id) => {
  return await Depart.findByPk(depart_id);
};

export const findByName = async (depart_name) => {
  return await Depart.findOne({ where: { depart_name } });
};

export const create = async (data) => {
  return await Depart.create(data);
};

export const update = async (depart_id, data) => {
  return await Depart.update(data, { where: { depart_id } });
};

export const remove = async (depart_id) => {
  return await Depart.destroy({ where: { depart_id } });
};

export const countEmployees = async (depart_id) => {
  return await Employee.count({ where: { depart_id } });
};