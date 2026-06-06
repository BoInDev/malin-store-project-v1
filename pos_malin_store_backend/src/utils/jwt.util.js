import jwt from "jsonwebtoken";
import authConfig from "../config/auth.config.js";

export const generateAccessToken = (payload) => {
  return jwt.sign(payload, authConfig.jwtSecret, {
    expiresIn: authConfig.jwtAccessExpires,
  });
};

export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, authConfig.jwtRefreshSecret, {
    expiresIn: authConfig.jwtRefreshExpires,
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, authConfig.jwtSecret);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, authConfig.jwtRefreshSecret);
};
