import * as repo from "../repositories/employeeReport.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

export const getSalesByEmployee = async (req, res, next) => {
  try {
    const { date_from, date_to, branch_id, employee_id } = req.query;
    const data = await repo.getSalesByEmployee({ date_from, date_to, branch_id, employee_id });
    return successResponse(res, "ດຶງລາຍງານສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const getMyShift = async (req, res, next) => {
  try {
    const data = await repo.getMyShiftSummary(req.userId);
    return successResponse(res, "ດຶງຂໍ້ມູນກະສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const getEmployeeSales = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { date_from, date_to } = req.query;
    const result = await repo.getEmployeeSalesHistory(req.params.id, { limit, offset, date_from, date_to });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງປະຫວັດສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

export const getLeaderboard = async (req, res, next) => {
  try {
    const { period = "today", branch_id, limit = 10 } = req.query;
    const data = await repo.getSalesLeaderboard({ period, branch_id, limit: parseInt(limit) });
    return successResponse(res, "ດຶງ Leaderboard ສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const getDailySummary = async (req, res, next) => {
  try {
    const { date } = req.query;
    const data = await repo.getDailySummary({ date });
    return successResponse(res, "ດຶງ Daily Summary ສຳເລັດ", data);
  } catch (err) { next(err); }
};
