import * as repo from "../repositories/activityLog.repository.js";
import { successResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";

export const getLogs = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { user_id, entity, date_from, date_to } = req.query;
    const result = await repo.getLogs({ limit, offset, user_id, entity, date_from, date_to });
    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງ Activity Log ສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};
