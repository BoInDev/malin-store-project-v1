import * as repo from "../repositories/alert.repository.js";
import { successResponse } from "../utils/response.util.js";

export const getLowStock      = async (req, res, next) => { try { return successResponse(res,"ສຳເລັດ",await repo.getLowStockProducts(req.query.warehouse_id)); } catch(e){next(e);} };
export const getExpiring      = async (req, res, next) => { try { return successResponse(res,"ສຳເລັດ",await repo.getExpiringProducts(parseInt(req.query.days||30))); } catch(e){next(e);} };
export const getUrgentRequests= async (req, res, next) => { try { return successResponse(res,"ສຳເລັດ",await repo.getUrgentRequests()); } catch(e){next(e);} };
export const getSummary       = async (req, res, next) => { try { return successResponse(res,"ສຳເລັດ",await repo.generateAlertSummary()); } catch(e){next(e);} };
export const getConfigs       = async (req, res, next) => { try { return successResponse(res,"ສຳເລັດ",await repo.getConfigs()); } catch(e){next(e);} };
export const upsertConfig     = async (req, res, next) => { try { return successResponse(res,"ບັນທຶກສຳເລັດ",await repo.upsertConfig(req.body)); } catch(e){next(e);} };
