import { Op } from "sequelize";
import db from "../models/index.js";

const { ActivityLog, Employee } = db;

// ============================================================
// Fire-and-forget log
// ============================================================
export const log = async ({
  userId, userType = "employee", action, entity, entityId,
  description, oldValue, newValue, ipAddress, userAgent,
} = {}) => {
  try {
    await ActivityLog.create({
      user_id:    userId,
      user_type:  userType,
      action,
      entity,
      entity_id:  entityId,
      description,
      old_value:  oldValue  ? JSON.stringify(oldValue)  : null,
      new_value:  newValue  ? JSON.stringify(newValue)  : null,
      ip_address: ipAddress,
      user_agent: userAgent,
    });
  } catch (e) {
    console.error("Activity log failed:", e.message);
  }
};

// ============================================================
// List with filters
// ============================================================
export const getLogs = async ({ limit = 50, offset = 0, user_id, entity, date_from, date_to } = {}) => {
  const where = {};
  if (user_id) where.user_id = user_id;
  if (entity)  where.entity  = entity;
  if (date_from || date_to) {
    where.created_at = {};
    if (date_from) where.created_at[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to); end.setHours(23,59,59,999);
      where.created_at[Op.lte] = end;
    }
  }
  return ActivityLog.findAndCountAll({
    where, limit, offset,
    order: [["log_id","DESC"]],
    distinct: true,
  });
};
