import * as settingsRepo from "../repositories/settings.repository.js";
import { VatType } from "../models/index.js";
import { successResponse, errorResponse } from "../utils/response.util.js";

export const getSettings = async (req, res) => {
  try {
    const settings = await settingsRepo.getSettings();
    return successResponse(res, "ດຶງຂໍ້ມູນຕັ້ງຄ່າສຳເລັດ", settings);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { vat_enabled, vat_inclusive } = req.body;
    const updated = await settingsRepo.updateSettings(
      { vat_enabled, vat_inclusive },
      req.userId
    );
    return successResponse(res, "ບັນທຶກຕັ້ງຄ່າສຳເລັດ", updated);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

export const getVatTypes = async (req, res) => {
  try {
    const types = await VatType.findAll({ order: [["vat_type_id", "ASC"]] });
    return successResponse(res, "ດຶງ VAT types ສຳເລັດ", types);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
