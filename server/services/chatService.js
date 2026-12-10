import Booking from "../models/Bookings.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

function toId(val) {
  if (!val) return null;
  return String(val._id || val);
}

export async function getOrCreateConversationByBooking(bookingId, authUser) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const err = new Error("Booking not found");
    err.status = 404;
    throw err;
  }

  const customerId = booking.customerId || booking.customer;
  const providerId = booking.providerId || booking.provider;

  if (!customerId || !providerId) {
    const err = new Error(
      "Booking does not have both customer and provider assigned",
    );
    err.status = 400;
    throw err;
  }

  const requesterId = toId(authUser._id || authUser.id);
  const isCustomer = toId(customerId) === requesterId;
  const isProvider = toId(providerId) === requesterId;
  const isAdmin = authUser.role === "admin";

  if (!isCustomer && !isProvider && !isAdmin) {
    const err = new Error("Not authorized to access this booking conversation");
    err.status = 403;
    throw err;
  }

  let conversation = await Conversation.findOne({
    bookingId: booking._id,
  });

  if (!conversation) {
    const isClosed = [
      "Completed",
      "Cancelled",
      "completed",
      "cancelled",
    ].includes(booking.status);
    conversation = await Conversation.create({
      bookingId: booking._id,
      customerId,
      providerId,
      status: isClosed ? "closed" : "active",
    });
  }

  return { conversation, booking };
}

export async function sendBookingChatMessage({ bookingId, authUser, text }) {
  const cleanText = typeof text === "string" ? text.trim() : "";
  if (!cleanText) {
    const err = new Error("Message text is required");
    err.status = 400;
    throw err;
  }

  const senderId = toId(authUser._id || authUser.id);
  const senderDoc =
    authUser.name && authUser.role
      ? authUser
      : await User.findById(senderId).select("_id name role");

  if (!senderDoc) {
    const err = new Error("Sender user not found");
    err.status = 404;
    throw err;
  }

  const { conversation } = await getOrCreateConversationByBooking(
    bookingId,
    senderDoc,
  );

  if (conversation.status === "closed") {
    const err = new Error("This conversation is closed");
    err.status = 400;
    throw err;
  }

  const isSenderCustomer = toId(conversation.customerId) === senderId;
  const recipientId = isSenderCustomer
    ? conversation.providerId
    : conversation.customerId;

  const savedMessage = await Message.create({
    conversationId: conversation._id,
    senderId: senderDoc._id,
    senderRole: senderDoc.role || (isSenderCustomer ? "customer" : "provider"),
    text: cleanText,
    isRead: false,
  });

  conversation.lastMessage = {
    text: cleanText,
    senderId: senderDoc._id,
    sentAt: savedMessage.createdAt,
  };
  await conversation.save();

  const notification = await Notification.create({
    recipientId,
    senderId: senderDoc._id,
    bookingId: conversation.bookingId,
    message: `${senderDoc.name}: ${cleanText.slice(0, 120)}`,
    isRead: false,
  });

  const messagePayload = {
    _id: savedMessage._id,
    conversationId: conversation._id,
    bookingId: conversation.bookingId,
    senderId: {
      _id: senderDoc._id,
      name: senderDoc.name,
      role: senderDoc.role,
    },
    senderRole: savedMessage.senderRole,
    text: savedMessage.text,
    isRead: savedMessage.isRead,
    createdAt: savedMessage.createdAt,
  };

  return {
    conversation,
    message: messagePayload,
    notification,
    recipientId: toId(recipientId),
  };
}
