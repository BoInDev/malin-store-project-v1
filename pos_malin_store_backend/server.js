import dotenv from "dotenv";
dotenv.config();

import { createServer } from "http";
import app from "./src/app.js";
import sequelize from "./src/config/db.config.js";
import "./src/models/index.js"; // Load models + associations
import { initSocketServer } from "./src/sockets/socket.server.js";
import { initCronJobs } from "./src/services/cron.service.js";

const PORT = process.env.PORT || 5000;

// ============================================
// Start Server
// ============================================
const startServer = async () => {
  try {
    // ກວດສອບການເຊື່ອມຕໍ່ Database
    await sequelize.authenticate();
    console.log("✅ Database ເຊື່ອມຕໍ່ສຳເລັດ");

    // Sync (development only - ບໍ່ແນະນຳໃຊ້ໃນ production)
    // await sequelize.sync({ alter: false });
    // console.log("✅ Models synced");

    // ສ້າງ HTTP server + Socket.io
    const httpServer = createServer(app);
    initSocketServer(httpServer);

    // Cron jobs
    initCronJobs();

    // ເລີ່ມ Server
    httpServer.listen(PORT, () => {
      console.log(`

  🚀 POS Malin Store API

  ➜ Server:    http://localhost:${PORT}
  ➜ API:       http://localhost:${PORT}/api
  ➜ Health:    http://localhost:${PORT}/api/health
  ➜ Mode:      ${process.env.NODE_ENV || "development"}

      `);
    });
  } catch (error) {
    console.error("❌ ບໍ່ສາມາດເຊື່ອມຕໍ່ Database:", error.message);
    process.exit(1);
  }
};

// ============================================
// Handle uncaught errors
// ============================================
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err.message);
  process.exit(1);
});

startServer();
