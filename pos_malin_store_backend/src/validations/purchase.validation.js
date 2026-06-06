import Joi from "joi";

// ============================================
// Shared sub-schemas
// ============================================
const purchaseDetailItemSchema = Joi.object({
  item_product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  item_pack_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຫນ່ວຍ",
  }),
  quantity_ordered: Joi.number().positive().required().messages({
    "number.positive": "ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0",
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ",
  }),
  unit_cost: Joi.number().min(0).required().messages({
    "any.required": "ກະລຸນາປ້ອນລາຄາ",
  }),
  discount_amount: Joi.number().min(0).default(0),
  discount_percent: Joi.number().min(0).max(100).default(0),
  expiry_date: Joi.date().allow(null, ""),
  production_date: Joi.date().allow(null, ""),
  batch_number: Joi.string().max(50).allow(null, ""),
  notes: Joi.string().allow(null, ""),
});

const receiptDetailItemSchema = Joi.object({
  po_detail_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາລະບຸ po_detail_id",
  }),
  item_product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາລະບຸ item_product_id",
  }),
  quantity_received: Joi.number().positive().required().messages({
    "number.positive": "ຈຳນວນຮັບຕ້ອງຫຼາຍກວ່າ 0",
    "any.required": "ກະລຸນາປ້ອນຈຳນວນຮັບ",
  }),
  unit_cost: Joi.number().min(0).allow(null),
  expiry_date: Joi.date().allow(null, ""),
  production_date: Joi.date().allow(null, ""),
  batch_number: Joi.string().max(50).allow(null, ""),
  notes: Joi.string().allow(null, ""),
});

// ============================================
// POST /api/purchases — create draft PO
// ============================================
export const createPurchaseSchema = Joi.object({
  supplier_id: Joi.number().integer().positive().allow(null),
  warehouse_id: Joi.number().integer().positive().allow(null),
  branch_id: Joi.number().integer().positive().allow(null),
  order_date: Joi.date().allow(null),
  expected_date: Joi.date().allow(null),
  discount_amount: Joi.number().min(0).default(0),
  discount_percent: Joi.number().min(0).max(100).default(0),
  vat_percent: Joi.number().min(0).max(100).default(0),
  currency_code: Joi.string().max(10).default("LAK"),
  exchange_rate: Joi.number().min(0).default(1),
  notes: Joi.string().allow(null, ""),
  terms: Joi.string().allow(null, ""),
  items: Joi.array().items(purchaseDetailItemSchema).min(1).required().messages({
    "array.min": "ຕ້ອງມີສິນຄ້າຢ່າງໜ້ອຍ 1 ລາຍການ",
    "any.required": "ກະລຸນາລະບຸລາຍການສິນຄ້າ",
  }),
});

// ============================================
// PUT /api/purchases/:id — update draft PO
// ============================================
export const updatePurchaseSchema = Joi.object({
  supplier_id: Joi.number().integer().positive().allow(null),
  warehouse_id: Joi.number().integer().positive().allow(null),
  branch_id: Joi.number().integer().positive().allow(null),
  order_date: Joi.date().allow(null),
  expected_date: Joi.date().allow(null),
  discount_amount: Joi.number().min(0),
  discount_percent: Joi.number().min(0).max(100),
  vat_percent: Joi.number().min(0).max(100),
  currency_code: Joi.string().max(10),
  exchange_rate: Joi.number().min(0),
  notes: Joi.string().allow(null, ""),
  terms: Joi.string().allow(null, ""),
  items: Joi.array().items(purchaseDetailItemSchema).min(1).messages({
    "array.min": "ຕ້ອງມີສິນຄ້າຢ່າງໜ້ອຍ 1 ລາຍການ",
  }),
});

// ============================================
// POST /api/purchases/:id/receive — GRN
// ============================================
export const receivePurchaseSchema = Joi.object({
  received_date: Joi.date().allow(null),
  warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
  }),
  notes: Joi.string().allow(null, ""),
  items: Joi.array().items(receiptDetailItemSchema).min(1).required().messages({
    "array.min": "ຕ້ອງລະບຸສິນຄ້າທີ່ຮັບຢ່າງໜ້ອຍ 1 ລາຍການ",
    "any.required": "ກະລຸນາລະບຸລາຍການສິນຄ້າທີ່ຮັບ",
  }),
});

// ============================================
// PUT /api/purchases/:id/cancel
// ============================================
export const cancelPurchaseSchema = Joi.object({
  reason: Joi.string().min(3).required().messages({
    "string.min": "ກາລຸນາລະບຸເຫດຜົນຢ່າງໜ້ອຍ 3 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາລະບຸເຫດຜົນການຍົກເລີກ",
  }),
});

// ============================================
// POST /api/purchases/:id/payments
// ============================================
export const addPaymentSchema = Joi.object({
  amount: Joi.number().positive().required().messages({
    "number.positive": "ຈຳນວນເງິນຕ້ອງຫຼາຍກວ່າ 0",
    "any.required": "ກະລຸນາລະບຸຈຳນວນເງິນ",
  }),
  payment_date: Joi.date().required().messages({
    "any.required": "ກະລຸນາລະບຸວັນທີຈ່າຍ",
  }),
  payment_method: Joi.string().max(50).allow(null, ""),
  reference_no: Joi.string().max(100).allow(null, ""),
  notes: Joi.string().allow(null, ""),
});

// ============================================
// Legacy schemas (kept for backward compat)
// ============================================

export const confirmPurchaseBodySchema = Joi.object({
  warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
  }),
  branch_id: Joi.number().integer().positive().allow(null),
});

export const cartItemSchema = Joi.object({
  item_product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  item_pack_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຫນ່ວຍ",
  }),
  purchase_values: Joi.number().positive().required().messages({
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ",
  }),
  base_purchase_values: Joi.number().positive().required(),
  price_purchase: Joi.number().min(0).required().messages({
    "any.required": "ກະລຸນາປ້ອນລາຄາ",
  }),
  price_service: Joi.number().min(0).default(0),
  expiry_date: Joi.date().allow(null, ""),
});

export const updateCartItemSchema = Joi.object({
  purchase_values: Joi.number().positive().required(),
  base_purchase_values: Joi.number().positive().required(),
  price_purchase: Joi.number().min(0).required(),
  price_service: Joi.number().min(0).default(0),
});

export const confirmFromCartSchema = Joi.object({
  purchase_uuid: Joi.string().required().messages({
    "any.required": "ກະລຸນາສົ່ງ purchase_uuid",
  }),
  warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
  }),
  supplier_id: Joi.number().integer().positive().allow(null),
  branch_id: Joi.number().integer().positive().allow(null),
  purchase_date: Joi.date().allow(null),
  notes: Joi.string().allow(null, ""),
});

export const updateBillStatusSchema = Joi.object({
  bill_status_id: Joi.number().integer().required().messages({
    "any.required": "ກະລຸນາເລືອກສະຖານະໃບບິນ",
  }),
});

export const addToCartSchema = cartItemSchema;
export const confirmPurchaseSchema = confirmFromCartSchema;
