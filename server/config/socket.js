import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;

// Online users: userId -> socketId
const onlineUsers = new Map();

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Socket authentication
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      socket.user = decoded;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.user.id);

    console.log(`User connected: ${userId}`);

    // Register online user
    onlineUsers.set(userId, socket.id);

    // Personal room
    socket.join(`user:${userId}`);

    // Notify others
    io.emit("user:online", {
      userId,
    });

    // Join booking chat room
    socket.on("booking:join", ({ bookingId }) => {
      if (!bookingId) return;

      socket.join(`booking:${bookingId}`);

      console.log(
        `User ${userId} joined booking ${bookingId}`
      );
    });

    // Leave booking chat room
    socket.on("booking:leave", ({ bookingId }) => {
      if (!bookingId) return;

      socket.leave(`booking:${bookingId}`);
    });

    // Send chat message
    socket.on("chat:send", (data, callback) => {
      try {
        const { bookingId, message } = data || {};

        if (!bookingId || !message?.trim()) {
          return callback?.({
            success: false,
            message: "Booking ID and message are required",
          });
        }

        const newMessage = {
          bookingId,
          senderId: userId,
          message: message.trim(),
          createdAt: new Date(),
        };

        // Demo broadcast only.
        // Production mein message database mein save karna zaroori hai.
        io.to(`booking:${bookingId}`).emit(
          "chat:receive",
          newMessage
        );

        callback?.({
          success: true,
          data: newMessage,
        });
      } catch (error) {
        callback?.({
          success: false,
          message: "Unable to send message",
        });
      }
    });

    // Booking status update
    socket.on("booking:status:update", (data) => {
      const { bookingId, status } = data || {};

      if (!bookingId || !status) return;

      // Demo event only.
      // Production mein role, booking ownership aur DB update verify karein.
      io.to(`booking:${bookingId}`).emit(
        "booking:status:updated",
        {
          bookingId,
          status,
          updatedBy: userId,
          updatedAt: new Date(),
        }
      );
    });

    // Disconnect
    socket.on("disconnect", () => {
      if (onlineUsers.get(userId) === socket.id) {
        onlineUsers.delete(userId);

        io.emit("user:offline", {
          userId,
        });
      }

      console.log(`User disconnected: ${userId}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

export const getOnlineUsers = () => {
  return onlineUsers;
};