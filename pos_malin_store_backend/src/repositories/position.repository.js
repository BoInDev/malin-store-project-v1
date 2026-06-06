import { Op } from "sequelize";
import db from "../models/index.js";

const { Position, Employee } = db;

export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.position_name = { [Op.like]: `%${search}%` };
  }

  return await Position.findAndCountAll({
    where,
    limit,
    offset,
    order: [["position_id", "ASC"]],
  });
};

export const findAll = async () => {
  return await Position.findAll({ order: [["position_id", "ASC"]] });
};

export const findById = async (position_id) => {
  return await Position.findByPk(position_id);
};

export const findByName = async (position_name) => {
  return await Position.findOne({ where: { position_name } });
};

export const create = async (data) => {
  return await Position.create(data);
};

export const update = async (position_id, data) => {
  return await Position.update(data, { where: { position_id } });
};

export const remove = async (position_id) => {
  return await Position.destroy({ where: { position_id } });
};

export const countEmployees = async (position_id) => {
  return await Employee.count({ where: { position_id } });
};