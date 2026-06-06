import Joi from "joi";

export const createRefundSchema = Joi.object({
  sale_item_id: Joi.number().integer().required().messages({
    "number.base": "sale_item_id ຕ້ອງເປັນຕົວເລກ",
    "any.required": "ກະລຸນາລະບຸ sale_item_id"
  }),

  refund_type: Joi.string().valid("full", "partial").required().messages({
    "string.base": "refund_type ຕ້ອງເປັນ string",
    "any.only": "refund_type ຕ້ອງເປັນ full ຫຼື partial",
    "any.required": "ກະລຸນາລະບຸ refund_type"
  }),

  reason: Joi.string().valid("defective", "wrong_item", "customer_request", "other").required().messages({
    "string.base": "reason ຕ້ອງເປັນ string",
    "any.only": "reason ຕ້ອງເປັນ defective, wrong_item, customer_request, ຫຼື other",
    "any.required": "ກະລຸນາລະບຸສາເຫດການຄືນ"
  }),

  reason_note: Joi.string().allow("", null).max(500).messages({
    "string.max": "ໝາຍເຫດຍາວເກີນໄປ (ສູງສຸດ 500 ຕົວອັກສອນ)"
  }),

  refund_method: Joi.string().valid("cash", "transfer", "store_credit").required().messages({
    "string.base": "refund_method ຕ້ອງເປັນ string",
    "any.only": "refund_method ຕ້ອງເປັນ cash, transfer, ຫຼື store_credit",
    "any.required": "ກະລຸນາເລືອກວິທີຄືນເງິນ"
  }),

  refund_reference: Joi.string().allow("", null).max(100).messages({
    "string.max": "ເລກອ້າງອີງຍາວເກີນໄປ (ສູງສຸດ 100 ຕົວອັກສອນ)"
  }),

  return_to_stock: Joi.boolean().default(true).messages({
    "boolean.base": "return_to_stock ຕ້ອງເປັນ true ຫຼື false"
  }),

  items: Joi.array().items(
    Joi.object({
      sale_item_detail_id: Joi.number().integer().required().messages({
        "number.base": "sale_item_detail_id ຕ້ອງເປັນຕົວເລກ",
        "any.required": "ກະລຸນາລະບຸ sale_item_detail_id"
      }),

      quantity_refunded: Joi.number().min(0.01).required().messages({
        "number.base": "quantity_refunded ຕ້ອງເປັນຕົວເລກ",
        "number.min": "ຈຳນວນຄືນຕ້ອງມາກກວ່າ 0",
        "any.required": "ກະລຸນາລະບຸຈຳນວນຄືນ"
      }),

      reason_note: Joi.string().allow("", null).max(200).messages({
        "string.max": "ໝາຍເຫດລາຍການຍາວເກີນໄປ (ສູງສຸດ 200 ຕົວອັກສອນ)"
      }),

      return_to_stock: Joi.boolean().messages({
        "boolean.base": "return_to_stock ຕ້ອງເປັນ true ຫຼື false"
      }),

      warehouse_id: Joi.number().integer().allow(null).messages({
        "number.base": "warehouse_id ຕ້ອງເປັນຕົວເລກ"
      }),

      batch_number: Joi.string().allow("", null).max(50).messages({
        "string.max": "batch_number ຍາວເກີນໄປ (ສູງສຸດ 50 ຕົວອັກສອນ)"
      }),
    })
  ).min(1).required().messages({
    "array.base": "items ຕ້ອງເປັນ array",
    "array.min": "ຕ້ອງມີລາຍການຄືນຢ່າງໜ້ອຍ 1 ລາຍການ",
    "any.required": "ກະລຸນາເລືອກລາຍການທີ່ຈະຄືນ"
  }),
}).custom((value, helpers) => {
  // Custom validation: Transfer method must have reference
  if (value.refund_method === "transfer" && (!value.refund_reference || value.refund_reference.trim() === "")) {
    return helpers.error("any.custom", {
      message: "ການໂອນຕ້ອງມີເລກອ້າງອີງ"
    });
  }

  return value;
});

export const getRefundsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1).messages({
    "number.base": "page ຕ້ອງເປັນຕົວເລກ",
    "number.min": "page ຕ້ອງມາກກວ່າ 0"
  }),

  limit: Joi.number().integer().min(1).max(100).default(20).messages({
    "number.base": "limit ຕ້ອງເປັນຕົວເລກ",
    "number.min": "limit ຕ້ອງມາກກວ່າ 0",
    "number.max": "limit ສູງສຸດ 100"
  }),

  status: Joi.string().valid("pending", "approved", "completed", "cancelled").allow("").messages({
    "string.base": "status ຕ້ອງເປັນ string",
    "any.only": "status ຕ້ອງເປັນ pending, approved, completed, ຫຼື cancelled"
  }),

  reason: Joi.string().valid("defective", "wrong_item", "customer_request", "other").allow("").messages({
    "string.base": "reason ຕ້ອງເປັນ string",
    "any.only": "reason ຕ້ອງເປັນ defective, wrong_item, customer_request, ຫຼື other"
  }),

  date_from: Joi.date().iso().allow("", null).messages({
    "date.base": "date_from ຕ້ອງເປັນວັນທີທີ່ຖືກຕ້ອງ",
    "date.format": "date_from ຕ້ອງເປັນຮູບແບບ ISO (YYYY-MM-DD)"
  }),

  date_to: Joi.date().iso().allow("", null).messages({
    "date.base": "date_to ຕ້ອງເປັນວັນທີທີ່ຖືກຕ້ອງ",
    "date.format": "date_to ຕ້ອງເປັນຮູບແບບ ISO (YYYY-MM-DD)"
  }),

  search: Joi.string().allow("").max(100).messages({
    "string.max": "search ຍາວເກີນໄປ (ສູງສຸດ 100 ຕົວອັກສອນ)"
  }),
}).custom((value, helpers) => {
  // Custom validation: date_from should be <= date_to
  if (value.date_from && value.date_to && new Date(value.date_from) > new Date(value.date_to)) {
    return helpers.error("any.custom", {
      message: "ວັນທີເລີ່ມຕ້ນຕ້ອງນ້ອຍກວ່າຫຼືເທົ່າກັບວັນທີສິ້ນສຸດ"
    });
  }

  return value;
});

export const getStatsSchema = Joi.object({
  date_from: Joi.date().iso().allow("", null).messages({
    "date.base": "date_from ຕ້ອງເປັນວັນທີທີ່ຖືກຕ້ອງ",
    "date.format": "date_from ຕ້ອງເປັນຮູບແບບ ISO (YYYY-MM-DD)"
  }),

  date_to: Joi.date().iso().allow("", null).messages({
    "date.base": "date_to ຕ້ອງເປັນວັນທີທີ່ຖືກຕ້ອງ",
    "date.format": "date_to ຕ້ອງເປັນຮູບແບບ ISO (YYYY-MM-DD)"
  }),
}).custom((value, helpers) => {
  // Custom validation: date_from should be <= date_to
  if (value.date_from && value.date_to && new Date(value.date_from) > new Date(value.date_to)) {
    return helpers.error("any.custom", {
      message: "ວັນທີເລີ່ມຕ້ນຕ້ອງນ້ອຍກວ່າຫຼືເທົ່າກັບວັນທີສິ້ນສຸດ"
    });
  }

  return value;
});