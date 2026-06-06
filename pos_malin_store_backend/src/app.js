import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import helmet from "helmet";
import xssClean from "xss-clean";
import hpp from "hpp";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import routes from "./routes/index.js";
import errorHandler from "./middlewares/errorHandler.middleware.js";
import { errorResponse } from "./utils/response.util.js";
import { globalLimiter } from "./middlewares/rateLimiter.middleware.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ============================================
// Security Middlewares
// ============================================
app.use(helmet());

// ============================================
// CORS
// ============================================
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",  // Vite default
      "http://localhost:3001",
      process.env.CLIENT_URL,
    ].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  })
);

// ============================================
// Body Parser
// ============================================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// ============================================
// XSS & HPP Protection
// ============================================
app.use(xssClean());
app.use(hpp());

// ============================================
// Logger
// ============================================
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ============================================
// Rate Limit (ປ້ອງກັນ Brute Force)
// ============================================
app.use("/api/", globalLimiter);

// ============================================
// Static Files (uploads)
// ============================================
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  },
  express.static(path.join(__dirname, "..", "public", "uploads"))
);

// ============================================
// API Routes
// ============================================
app.use("/api", routes);

// ============================================
// Root
// ============================================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 POS Malin Store API",
    version: "1.0.0",
    docs: "/api/health",
  });
});

// ============================================
// 404 Handler
// ============================================
app.use((req, res) => {
  return errorResponse(res, `ບໍ່ພົບເສັ້ນທາງ: ${req.originalUrl}`, 404);
});

// ============================================
// Global Error Handler
// ============================================
app.use(errorHandler);

export default app;
