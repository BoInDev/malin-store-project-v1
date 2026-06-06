import multer from "multer";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

// ✅ ສ້າງ folder ອັດຕະໂນມັດຖ້າບໍ່ມີ
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const createStorage = (destination) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadPath = `public/uploads/${destination}`;
      ensureDir(uploadPath); // ✅ ເພີ່ມບັນທັດນີ້
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const filename = `${uuidv4()}${ext}`;
      cb(null, filename);
    },
  });
};

const imageFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("ອະນຸຍາດສະເພາະໄຟລ໌ຮູບພາບ (jpeg, png, gif, webp) ເທົ່ານັ້ນ"), false);
  }
};

const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024;

export const uploadEmployee = multer({
  storage: createStorage("employees"),
  fileFilter: imageFilter,
  limits: { fileSize: maxSize },
});

export const uploadCustomer = multer({
  storage: createStorage("customers"),
  fileFilter: imageFilter,
  limits: { fileSize: maxSize },
});

export const uploadProduct = multer({
  storage: createStorage("products"),
  fileFilter: imageFilter,
  limits: { fileSize: maxSize },
});

export const uploadBranch = multer({
  storage: createStorage("branches"),
  fileFilter: imageFilter,
  limits: { fileSize: maxSize },
});

export const uploadSupplier = multer({
  storage: createStorage("suppliers"),
  fileFilter: imageFilter,
  limits: { fileSize: maxSize },
});

export const uploadSlip = multer({
  storage: createStorage("slips"),
  fileFilter: imageFilter,
  limits: { fileSize: maxSize },
});