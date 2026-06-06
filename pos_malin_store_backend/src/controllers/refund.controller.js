import * as refundRepo from "../repositories/refund.repository.js";
import * as pdfService from "../services/pdf.service.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";

// ============================================
// Create Refund
// ============================================
export const create = async (req, res) => {
  try {
    const refund = await refundRepo.createRefund({
      ...req.body,
      user_id: req.user?.employee_id || req.userId, // Support both auth patterns
    });

    return successResponse(res, "ຄືນເງິນສຳເລັດ", refund, 201);
  } catch (error) {
    console.error("Refund creation error:", error);
    return errorResponse(res, error.message, 400);
  }
};

// ============================================
// Get Refunds List
// ============================================
export const list = async (req, res) => {
  try {
    const result = await refundRepo.getRefunds(req.query);
    return paginationResponse(
      res,
      "ສຳເລັດ",
      result.data,
      {
        totalItems: result.pagination.total,
        totalPages: result.pagination.totalPages,
        currentPage: result.pagination.page,
        limit: result.pagination.limit,
      }
    );
  } catch (error) {
    console.error("Refund list error:", error);
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// Get Refund by ID
// ============================================
export const getById = async (req, res) => {
  try {
    const refund = await refundRepo.getRefundById(parseInt(req.params.id));

    if (!refund) {
      return errorResponse(res, "ບໍ່ພົບການຄືນເງິນ", 404);
    }

    return successResponse(res, "ສຳເລັດ", refund);
  } catch (error) {
    console.error("Get refund error:", error);
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// Get Bill for Refund (check eligibility)
// ============================================
export const getBillForRefund = async (req, res) => {
  try {
    const saleItemId = parseInt(req.params.saleItemId);

    if (!saleItemId || isNaN(saleItemId)) {
      return errorResponse(res, "sale_item_id ບໍ່ຖືກຕ້ອງ", 400);
    }

    const bill = await refundRepo.getBillForRefund(saleItemId);
    return successResponse(res, "ສຳເລັດ", bill);
  } catch (error) {
    console.error("Get bill for refund error:", error);

    // Handle specific business logic errors
    if (error.message.includes("ບໍ່ພົບບິນ") ||
        error.message.includes("ບິນທີ່ສຳເລັດ") ||
        error.message.includes("ເກີນ") ||
        error.message.includes("ບໍ່ສາມາດຄືນເງິນ")) {
      return errorResponse(res, error.message, 400);
    }

    return errorResponse(res, "ເກີດຂໍ້ຜິດພາດໃນການກວດສອບບິນ", 500);
  }
};

// ============================================
// Get Refund Statistics
// ============================================
export const getStats = async (req, res) => {
  try {
    const stats = await refundRepo.getRefundStats(req.query);
    return successResponse(res, "ສຳເລັດ", stats);
  } catch (error) {
    console.error("Refund stats error:", error);
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// Cancel Refund (Admin only)
// ============================================
export const cancel = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user?.employee_id || req.userId;

    // Note: This would require implementing cancelRefund in repository
    // For now, return not implemented
    return errorResponse(res, "ຍົກເລີກການຄືນເງິນຍັງບໍ່ໄດ້ implement", 501);
  } catch (error) {
    console.error("Cancel refund error:", error);
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// Approve Refund (Admin only)
// ============================================
export const approve = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.employee_id || req.userId;

    // Note: This would require implementing approveRefund in repository
    // For now, return not implemented
    return errorResponse(res, "ອະນຸມັດການຄືນເງິນຍັງບໍ່ໄດ້ implement", 501);
  } catch (error) {
    console.error("Approve refund error:", error);
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// Download Refund Receipt PDF
// ============================================
export const downloadReceipt = async (req, res) => {
  try {
    const refundId = parseInt(req.params.id);

    if (!refundId || isNaN(refundId)) {
      return errorResponse(res, "refund_id ບໍ່ຖືກຕ້ອງ", 400);
    }

    const refund = await refundRepo.getRefundById(refundId);

    if (!refund) {
      return errorResponse(res, "ບໍ່ພົບການຄືນເງິນ", 404);
    }

    const pdfBuffer = await pdfService.generateRefundReceiptPdf(refund);

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="refund-${refund.refund_number}.pdf"`,
      "Content-Length": pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error("Download refund receipt error:", error);

    if (error.message.includes("ບໍ່ພົບ")) {
      return errorResponse(res, error.message, 404);
    }

    return errorResponse(res, "ເກີດຂໍ້ຜິດພາດໃນການສ້າງໃບຮັບເງິນ", 500);
  }
};