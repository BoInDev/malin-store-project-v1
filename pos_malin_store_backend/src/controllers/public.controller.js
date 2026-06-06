import * as publicRepo from "../repositories/public.repository.js";
import {
  successResponse,
  errorResponse,
  paginationResponse,
} from "../utils/response.util.js";

// ============================================
// Helper — ສ້າງ image_url
// ============================================
const attachImageUrl = (items, req) => {
  const appPath = process.env.APPPath || `${req.protocol}://${req.get("host")}`;
  return items.map((item) => {
    const obj = item.toJSON ? item.toJSON() : item;
    if (obj.image) {
      obj.image_url = `${appPath}/uploads/products/${obj.image}`;
    }
    return obj;
  });
};

// ============================================
// GET /api/public/products
// ============================================
export const getProducts = async (req, res) => {
  try {
    const { page, limit, search, category_id, sortBy } = req.query;
    const result = await publicRepo.getPublicProducts({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 12,
      search,
      category_id,
      sortBy,
    });
    const dataWithImages = attachImageUrl(result.data, req); // ✅
    return paginationResponse(res, "ດຶງສິນຄ້າສຳເລັດ", dataWithImages, result.pagination);
  } catch (error) {
    console.error("❌ getProducts ERROR:", error.message);
    console.error(error.stack);
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/public/products/:id
// ============================================
export const getProductById = async (req, res) => {
  try {
    const product = await publicRepo.getPublicProductById(req.params.id);
    if (!product) return errorResponse(res, "ບໍ່ພົບສິນຄ້າ", 404);
    const [withImage] = attachImageUrl([product], req); // ✅
    return successResponse(res, "ດຶງສິນຄ້າສຳເລັດ", withImage);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/public/products/barcode/:barcode
// ============================================
export const getProductByBarcode = async (req, res) => {
  try {
    const product = await publicRepo.getProductByBarcode(req.params.barcode);
    if (!product) return errorResponse(res, "ບໍ່ພົບສິນຄ້າ", 404);
    const [withImage] = attachImageUrl([product], req); // ✅
    return successResponse(res, "ດຶງສິນຄ້າສຳເລັດ", withImage);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/public/categories
// ============================================
export const getCategories = async (req, res) => {
  try {
    const { limit } = req.query;
    const categories = await publicRepo.getPublicCategories({ limit });
    return successResponse(res, "ດຶງປະເພດສິນຄ້າສຳເລັດ", categories);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/public/featured
// ============================================
export const getFeatured = async (req, res) => {
  try {
    const { limit } = req.query;
    const products = await publicRepo.getFeaturedProducts({
      limit: limit ? parseInt(limit) : 8,
    });
    const dataWithImages = attachImageUrl(products, req); // ✅
    return successResponse(res, "ດຶງສິນຄ້າແນະນຳສຳເລັດ", dataWithImages);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ============================================
// GET /api/public/branches
// ============================================
export const getBranches = async (req, res) => {
  try {
    const branches = await publicRepo.getPublicBranches();
    return successResponse(res, "ດຶງສາຂາສຳເລັດ", branches);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};