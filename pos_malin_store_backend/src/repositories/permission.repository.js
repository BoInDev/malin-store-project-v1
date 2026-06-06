import sequelize from "../config/db.config.js";
import {
  HeaderTitle,
  SubHeader,
  PageTitle,
  PermissionAction,
  RoleUsePage,
  UserPermissionOverride,
} from "../models/index.js";

// ============================================
// ດຶງ menu tree ທັງໝົດ (header → sub → page)
// ============================================
export const getMenuTree = async () => {
  return HeaderTitle.findAll({
    order: [["header_title_id", "ASC"]],
    include: [
      {
        model: SubHeader,
        as: "subHeaders",
        order: [["sub_header_id", "ASC"]],
        include: [
          {
            model: PageTitle,
            as: "pageTitles",
            order: [["page_title_id", "ASC"]],
          },
        ],
      },
    ],
  });
};

// ============================================
// ດຶງ actions ທັງໝົດ (view, create, edit, …)
// ============================================
export const getActions = async () => {
  return PermissionAction.findAll({ order: [["sort_order", "ASC"]] });
};

// ============================================
// ດຶງ permissions ຂອງ role ໃດໜຶ່ງ
// return Map: "pageId:actionId" → is_allowed
// ============================================
export const getRolePermissions = async (roleId) => {
  return RoleUsePage.findAll({
    where: { role_id: roleId },
    attributes: ["page_title_id", "action_id", "is_allowed"],
  });
};

// ============================================
// ດຶງ override ຂອງ user ໃດໜຶ່ງ
// ============================================
export const getUserOverrides = async (userId, userType) => {
  return UserPermissionOverride.findAll({
    where: { user_id: userId, user_type: userType },
    attributes: ["page_title_id", "action_id", "is_allowed"],
  });
};

// ============================================
// Effective permissions = role base + user overrides
// Override entries win over role entries.
// Returns: Map { "pageId:actionId" → boolean }
// ============================================
export const getEffectivePermissions = async (userId, userType, roleId) => {
  const [rolePerms, overrides] = await Promise.all([
    getRolePermissions(roleId),
    getUserOverrides(userId, userType),
  ]);

  const map = new Map();

  for (const p of rolePerms) {
    map.set(`${p.page_title_id}:${p.action_id}`, p.is_allowed === 1);
  }
  // overrides win
  for (const o of overrides) {
    map.set(`${o.page_title_id}:${o.action_id}`, o.is_allowed === 1);
  }

  return map;
};

// ============================================
// ດຶງ permissions ສຳລັບ frontend/sidebar
// Returns: { [page_file_name]: { [action_key]: boolean } }
// ============================================
export const getMyPermissions = async (userId, userType, roleId) => {
  const [permMap, pages, actions] = await Promise.all([
    getEffectivePermissions(userId, userType, roleId),
    PageTitle.findAll({ attributes: ["page_title_id", "page_title_file_name"] }),
    PermissionAction.findAll({ attributes: ["action_id", "action_key"] }),
  ]);

  const actionMap = new Map(actions.map((a) => [a.action_id, a.action_key]));
  const pageMap = new Map(pages.map((p) => [p.page_title_id, p.page_title_file_name]));

  const result = {};

  for (const [key, allowed] of permMap.entries()) {
    const [pageId, actionId] = key.split(":").map(Number);
    const pageName = pageMap.get(pageId);
    const actionKey = actionMap.get(actionId);
    if (!pageName || !actionKey) continue;

    if (!result[pageName]) result[pageName] = {};
    result[pageName][actionKey] = allowed;
  }

  return result;
};

// ============================================
// ບັນທຶກ permissions ຂອງ role (replace all)
// permissions: [{ page_title_id, action_id, is_allowed }]
// ============================================
export const saveRolePermissions = async (roleId, permissions, createdBy) => {
  const t = await sequelize.transaction();
  try {
    // Delete existing for this role
    await RoleUsePage.destroy({ where: { role_id: roleId }, transaction: t });

    if (permissions.length > 0) {
      // Fetch header/sub ids for each page
      const pageIds = [...new Set(permissions.map((p) => p.page_title_id))];
      const pages = await PageTitle.findAll({
        where: { page_title_id: pageIds },
        include: [{ model: SubHeader, as: "subHeader", attributes: ["sub_header_id", "header_title_id"] }],
        transaction: t,
      });
      const pageInfoMap = new Map(
        pages.map((p) => [
          p.page_title_id,
          { sub_header_id: p.sub_header_id, header_title_id: p.subHeader?.header_title_id },
        ])
      );

      const rows = permissions
        .filter((p) => p.is_allowed) // only store allowed entries
        .map((p) => ({
          role_id: roleId,
          page_title_id: p.page_title_id,
          action_id: p.action_id,
          is_allowed: 1,
          header_title_id: pageInfoMap.get(p.page_title_id)?.header_title_id || null,
          sub_header_id: pageInfoMap.get(p.page_title_id)?.sub_header_id || null,
          created_by: createdBy || null,
        }));

      if (rows.length > 0) {
        await RoleUsePage.bulkCreate(rows, { transaction: t });
      }
    }

    await t.commit();
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================
// ບັນທຶກ overrides ຂອງ user (upsert)
// permissions: [{ page_title_id, action_id, is_allowed }]
// ============================================
export const saveUserOverrides = async (userId, userType, permissions, createdBy) => {
  const t = await sequelize.transaction();
  try {
    for (const p of permissions) {
      await UserPermissionOverride.upsert(
        {
          user_id: userId,
          user_type: userType,
          page_title_id: p.page_title_id,
          action_id: p.action_id,
          is_allowed: p.is_allowed ? 1 : 0,
          created_by: createdBy || null,
          updated_at: new Date(),
        },
        { transaction: t }
      );
    }
    await t.commit();
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================
// Reset overrides — ລຶບທຸກ override ຂອງ user
// ============================================
export const resetUserOverrides = async (userId, userType) => {
  return UserPermissionOverride.destroy({
    where: { user_id: userId, user_type: userType },
  });
};

// ============================================
// ກວດ permission ດຽວ (ສຳລັບ middleware)
// ============================================
export const checkPermission = async (userId, userType, roleId, pageFileName, actionKey) => {
  // Find page_title_id by file name
  const page = await PageTitle.findOne({
    where: { page_title_file_name: pageFileName },
    attributes: ["page_title_id"],
  });
  if (!page) return false;

  // Find action_id by key
  const action = await PermissionAction.findOne({
    where: { action_key: actionKey },
    attributes: ["action_id"],
  });
  if (!action) return false;

  const pageId = page.page_title_id;
  const actionId = action.action_id;

  // Check override first
  const override = await UserPermissionOverride.findOne({
    where: { user_id: userId, user_type: userType, page_title_id: pageId, action_id: actionId },
    attributes: ["is_allowed"],
  });
  if (override !== null) return override.is_allowed === 1;

  // Fall back to role permission
  const rolePerm = await RoleUsePage.findOne({
    where: { role_id: roleId, page_title_id: pageId, action_id: actionId },
    attributes: ["is_allowed"],
  });
  return rolePerm?.is_allowed === 1;
};
