import db from "../models/index.js";
import { log as logRepo } from "../repositories/activityLog.repository.js";

// ============================================================
// Quick log helper (fire-and-forget)
// Usage: import { log } from "../middlewares/activityLog.middleware.js"
// ============================================================
export { logRepo as log };

// ============================================================
// Activity Log Middleware Factory
// ============================================================
// ໃຊ້: router.post("/", verifyToken, logActivity("CREATE_SALE", "tb_sale_item"), controller)
// entity_id ຈະຖືກ inject ຈາກ res.locals.entityId ໂດຍ controller
// ============================================

export const logActivity = (action, entity = null) => {
  return async (req, res, next) => {
    // ດັກ res.json ເພື່ອຈັບ entityId ຫຼັງ response
    const originalJson = res.json.bind(res);

    res.json = async (body) => {
      originalJson(body);

      // ບໍ່ log ຖ້າ error
      if (!body?.success) return;

      try {
        const entityId =
          res.locals.entityId ||
          body?.data?.id ||
          body?.data?.sale_item_id ||
          body?.data?.purchase_id ||
          body?.data?.request_id ||
          null;

        await db.sequelize.query(
          `INSERT INTO tb_activity_log
             (user_id, user_type, action, entity, entity_id, description, ip_address, user_agent, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          {
            replacements: [
              req.userId || 0,
              req.userType || "employee",
              action,
              entity,
              entityId ? parseInt(entityId) : null,
              res.locals.logDescription || null,
              req.ip || req.headers["x-forwarded-for"] || null,
              req.headers["user-agent"]?.substring(0, 255) || null,
            ],
            type: db.sequelize.QueryTypes.INSERT,
          }
        );
      } catch {
        // ບໍ່ block request ຖ້າ log fail
      }
    };

    next();
  };
};
