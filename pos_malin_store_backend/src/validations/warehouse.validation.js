import Joi from "joi";

// ============================================
// Warehouse Type
// ============================================
export const createWarehouseTypeSchema = Joi.object({
  warehouse_type_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດຄັງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດຄັງ",
  }),
});

// ============================================
// Warehouse
// ============================================
const hierarchyFields = {
  warehouse_level: Joi.string().valid("main", "branch", "shop").messages({
    "any.only": "ລະດັບຄັງຕ້ອງເປັນ main, branch ຫຼື shop",
  }),
  parent_warehouse_id: Joi.number().integer().positive().allow(null),
  min_stock_level: Joi.number().integer().min(0),
};

export const createWarehouseSchema = Joi.object({
  warehouse_name: Joi.string().max(150).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ຄັງສິນຄ້າ",
    "any.required": "ກະລຸນາປ້ອນຊື່ຄັງສິນຄ້າ",
  }),
  warehouse_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກປະເພດຄັງ",
  }),
  ...hierarchyFields,
});

export const updateWarehouseSchema = Joi.object({
  warehouse_name: Joi.string().max(150).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ຄັງສິນຄ້າ",
    "any.required": "ກະລຸນາປ້ອນຊື່ຄັງສິນຄ້າ",
  }),
  warehouse_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກປະເພດຄັງ",
  }),
  ...hierarchyFields,
});

// ============================================
// Warehouse Control (assign employee)
// ============================================
export const assignEmployeeSchema = Joi.object({
  employee_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກພະນັກງານ",
  }),
});

// ============================================
// Stock Adjustment
// ============================================
export const adjustStockSchema = Joi.object({
  warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
    "number.base": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
  }),
  product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  quantity: Joi.number().required().messages({
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ",
    "number.base": "ຈຳນວນຕ້ອງເປັນຕົວເລກ",
  }),
  description: Joi.string().allow(null, ""),
});