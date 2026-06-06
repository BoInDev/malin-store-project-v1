import { Server } from "socket.io";
import { verifyAccessToken } from "../utils/jwt.util.js";
import { ROOMS } from "./events.js";

let io = null;

// ============================================
// JWT Auth Middleware
// ============================================
const authMiddleware = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("ບໍ່ມີ token"));

    const payload = verifyAccessToken(token);
    socket.user = payload; // { id, role_id, user_type }
    next();
  } catch {
    next(new Error("Token ບໍ່ຖືກຕ້ອງ"));
  }
};

// ============================================
// Room join handler
// ============================================
const handleConnection = (socket) => {
  const { id, user_type } = socket.user;

  if (user_type === "employee") {
    socket.join(ROOMS.ADMIN);
  } else if (user_type === "customer") {
    socket.join(ROOMS.CUSTOMER(id));
  }

  socket.on("disconnect", () => {
    // rooms are auto-cleaned by socket.io
  });
};

// ============================================
// Singleton: init once, get anywhere
// ============================================
export const initSocketServer = (httpServer) => {
  if (io) return io;

  const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:5173",
  ].filter(Boolean);

  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  io.use(authMiddleware);
  io.on("connection", handleConnection);

  console.log("✅ Socket.io ເລີ່ມແລ້ວ");
  return io;
};

export const getIo = () => io;
