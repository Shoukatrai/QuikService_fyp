import { sendBookingChatMessage } from "../services/chatService.js";
import Conversation from "../models/Conversation.js";
import Booking from "../models/Bookings.js";

function toId(val) {
  if (!val) return null;
  return String(val._id || val);
}

async function canAccessBooking(bookingId, authUser) {
  const booking = await Booking.findById(bookingId).lean();
  if (!booking) {
    return { allowed: false, message: "Booking not found" };
  }

  const customerId = toId(booking.customerId || booking.customer);
  const providerId = toId(booking.providerId || booking.provider);
  const requesterId = toId(authUser?._id || authUser?.id);

  const isCustomer = customerId && customerId === requesterId;
  const isProvider = providerId && providerId === requesterId;
  const isAdmin = authUser?.role === "admin";

  if (!isCustomer && !isProvider && !isAdmin) {
    return {
      allowed: false,
      message: "Not authorized to access this booking chat",
    };
  }

  return { allowed: true, booking, customerId, providerId };
}

export function registerChatHandlers(io, socket) {
  const authUser = socket.user;

  socket.on("join_booking", async (payload, ack) => {
    try {
      const bookingId =
        typeof payload === "string" ? payload : payload?.bookingId;

      if (!bookingId) {
        if (typeof ack === "function") {
          ack({ success: false, message: "bookingId is required" });
        }
        return;
      }

      const check = await canAccessBooking(bookingId, authUser);
      if (!check.allowed) {
        if (typeof ack === "function") {
          ack({ success: false, message: check.message });
        }
        return;
      }

      const roomName = `booking:${bookingId}`;
      await socket.join(roomName);

      const conversation = await Conversation.findOne({
        bookingId: check.booking._id,
      }).lean();

      if (typeof ack === "function") {
        ack({ success: true, room: roomName, conversation });
      }
    } catch (err) {
      console.error("join_booking error:", err);
      if (typeof ack === "function") {
        ack({ success: false, message: err.message || "Failed to join room" });
      }
    }
  });

  socket.on("leave_booking", async (payload) => {
    const bookingId =
      typeof payload === "string" ? payload : payload?.bookingId;
    if (!bookingId) return;
    await socket.leave(`booking:${bookingId}`);
  });

  socket.on("send_message", async (payload, ack) => {
    try {
      const bookingId = payload?.bookingId;
      const text = typeof payload?.text === "string" ? payload.text.trim() : "";

      if (!bookingId || !text) {
        if (typeof ack === "function") {
          ack({
            success: false,
            message: "bookingId and non-empty text are required",
          });
        }
        return;
      }

      const result = await sendBookingChatMessage({
        bookingId,
        authUser,
        text,
      });

      const roomName = `booking:${bookingId}`;
      io.to(roomName).emit("receive_message", result.message);

      const recipientIdStr = toId(result.recipientId);
      if (recipientIdStr && result.notification) {
        io.to(`user:${recipientIdStr}`).emit(
          "new_notification",
          result.notification,
        );
      }

      if (typeof ack === "function") {
        ack({
          success: true,
          conversation: result.conversation,
          message: result.message,
          notification: result.notification,
        });
      }
    } catch (err) {
      console.error("send_message error:", err);
      if (typeof ack === "function") {
        ack({
          success: false,
          message: err.message || "Failed to send message",
        });
      }
    }
  });
}
