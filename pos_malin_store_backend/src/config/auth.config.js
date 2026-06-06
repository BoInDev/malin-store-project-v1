import dotenv from "dotenv";
dotenv.config();

export default {
  jwtSecret: process.env.JWT_SECRET || "default-secret-key",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "default-refresh-secret-key",
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
};
