import Joi from "joi";

// Cart item (POST /cart/:uuid/items)
export const cartItemSchema = Joi.object({
  item_product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  item_pack_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຫນ່ວຍ",
  }),
  request_values: Joi.number().positive().required().messages({
    "number.positive": "ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0",
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ",
  }),
  base_request_values: Joi.number().positive().required().messages({
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ base",
  }),
  warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
  }),
});

// Cart item update (PUT /cart/:uuid/items/:cart_id)
export const updateCartItemSchema = Joi.object({
  request_values: Joi.number().positive().required(),
  base_request_values: Joi.number().positive().required(),
});

// POST /api/requests — create pending request from cart
export const createRequestSchema = Joi.object({
  request_uuid: Joi.string().required().messages({
    "any.required": "ກະລຸນາສົ່ງ request_uuid",
  }),
  request_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກປະເພດການເບີກ",
  }),
  notes: Joi.string().allow(null, ""),
  request_date: Joi.date().allow(null),
});

// PUT /api/requests/:id/approve
export const approveRequestSchema = Joi.object({
  to_warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງປາຍທາງ",
  }),
});

// PUT /api/requests/:id/reject
export const rejectRequestSchema = Joi.object({
  notes: Joi.string().allow(null, ""),
});

// Update status (legacy)
export const updateRequestStatusSchema = Joi.object({
  request_status_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສະຖານະ",
  }),
});

// Backward compat
export const addToCartSchema = cartItemSchema;
export const confirmRequestSchema = createRequestSchema;
