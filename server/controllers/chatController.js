import Booking from "../models/Bookings.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

function toId(val) {
  if (!val) return null;
  return String(val._id || val);
}

/**
 * Helper: Booking ke mutabiq conversation check karta hai;
 * agar maujood nahi to customerId aur providerId ke sath create karta hai.
 */
async function ensureBookingConversation(bookingId, authUser) {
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
      "Booking must have both customer and assigned provider",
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
    customerId,
    providerId,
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

export async function getMyConversations(req, res, next) {
  try {
    const userId = toId(req.user._id || req.user.id);

    const conversations = await Conversation.find({
      $or: [{ customerId: userId }, { providerId: userId }],
    })
      .populate(
        "bookingId",
        "status scheduledDate timeSlot serviceTitle category serviceId",
      )
      .populate("customerId", "name email phone avatar profileImage")
      .populate("providerId", "name email phone avatar profileImage")
      .sort({ "lastMessage.sentAt": -1, updatedAt: -1 })
      .lean();

    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversationId: conv._id,
          senderId: { $ne: userId },
          isRead: false,
        });

        const isCustomer =
          String(conv.customerId?._id || conv.customerId) === String(userId);
        const oppositeUser = isCustomer ? conv.providerId : conv.customerId;

        return {
          ...conv,
          unreadCount,
          opponent: oppositeUser
            ? {
                _id: oppositeUser._id,
                name: oppositeUser.name || "User",
                email: oppositeUser.email || "",
                phone: oppositeUser.phone || "",
                avatar: oppositeUser.avatar || oppositeUser.profileImage || "",
                role: isCustomer ? "provider" : "customer",
              }
            : null,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      conversations: enriched,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 2. GET /api/chat/booking/:bookingId
 * "Chat with Provider" click par conversation open/create karta hai + messages load karta hai
 */
export async function openBookingChat(req, res, next) {
  try {
    const { bookingId } = req.params;
    const userId = toId(req.user._id || req.user.id);

    const { conversation } = await ensureBookingConversation(
      bookingId,
      req.user,
    );

    await conversation.populate([
      { path: "customerId", select: "name email phone" },
      { path: "providerId", select: "name email phone" },
      {
        path: "bookingId",
        select: "status scheduledDate timeSlot serviceTitle category",
      },
    ]);

    // Samne wale ke unread messages ko read mark kar dein
    await Message.updateMany(
      {
        conversationId: conversation._id,
        senderId: { $ne: userId },
        isRead: false,
      },
      { $set: { isRead: true } },
    );

    const messages = await Message.find({ conversationId: conversation._id })
      .populate("senderId", "name role")
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      conversation,
      messages,
    });
  } catch (err) {
    if (err.status) {
      return res
        .status(err.status)
        .json({ success: false, message: err.message });
    }
    next(err);
  }
}

/**
 * 3. POST /api/chat/booking/:bookingId/messages
 * Pehla ya agla message bhejta hai:
 * - Conversation check/create
 * - Message DB mein save
 * - Conversation lastMessage update
 * - Opposite user (provider/customer) ke liye Notification create + Socket emit
 */
export async function sendBookingMessage(req, res, next) {
  try {
    const { bookingId } = req.params;
    const cleanText =
      typeof req.body?.text === "string" ? req.body.text.trim() : "";

    if (!cleanText) {
      return res
        .status(400)
        .json({ success: false, message: "Message text is required" });
    }

    const senderId = toId(req.user._id || req.user.id);
    const senderDoc =
      req.user.name && req.user.role
        ? req.user
        : await User.findById(senderId).select("_id name role");

    if (!senderDoc) {
      return res
        .status(404)
        .json({ success: false, message: "Sender user not found" });
    }

    const { conversation } = await ensureBookingConversation(
      bookingId,
      senderDoc,
    );

    if (conversation.status === "closed") {
      return res
        .status(400)
        .json({ success: false, message: "This conversation is closed" });
    }

    const isSenderCustomer = toId(conversation.customerId) === senderId;
    const recipientId = isSenderCustomer
      ? conversation.providerId
      : conversation.customerId;

    // 1. Save message
    const savedMessage = await Message.create({
      conversationId: conversation._id,
      senderId: senderDoc._id,
      senderRole:
        senderDoc.role || (isSenderCustomer ? "customer" : "provider"),
      text: cleanText,
      isRead: false,
    });

    // 2. Update conversation lastMessage
    conversation.lastMessage = {
      text: cleanText,
      senderId: senderDoc._id,
      sentAt: savedMessage.createdAt,
    };
    await conversation.save();

    // 3. Create notification for recipient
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

    const io = req.app.get("io");
    const recipientIdStr = toId(recipientId);

    if (io) {
      io.to(`booking:${bookingId}`).emit("receive_message", messagePayload);
      if (recipientIdStr) {
        io.to(`user:${recipientIdStr}`).emit("new_notification", notification);
      }
    }

    return res.status(201).json({
      success: true,
      conversation,
      message: messagePayload,
      notification,
    });
  } catch (err) {
    if (err.status) {
      return res
        .status(err.status)
        .json({ success: false, message: err.message });
    }
    next(err);
  }
}

/**
 * 4. PATCH /api/chat/booking/:bookingId/read
 * Booking chat ke messages ko read mark karta hai
 */
export async function markBookingMessagesRead(req, res, next) {
  try {
    const { bookingId } = req.params;
    const userId = toId(req.user._id || req.user.id);

    const { conversation } = await ensureBookingConversation(
      bookingId,
      req.user,
    );

    await Message.updateMany(
      {
        conversationId: conversation._id,
        senderId: { $ne: userId },
        isRead: false,
      },
      { $set: { isRead: true } },
    );

    await Notification.updateMany(
      {
        recipientId: userId,
        bookingId,
        isRead: false,
      },
      { $set: { isRead: true } },
    );

    return res.status(200).json({ success: true });
  } catch (err) {
    if (err.status) {
      return res
        .status(err.status)
        .json({ success: false, message: err.message });
    }
    next(err);
  }
}

/**
 * 5. GET /api/chat/notifications
 * Logged-in user ki notifications fetch karta hai
 */
export async function getMyNotifications(req, res, next) {
  try {
    const userId = toId(req.user._id || req.user.id);

    const notifications = await Notification.find({ recipientId: userId })
      .populate("senderId", "name role")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return res.status(200).json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 6. PATCH /api/chat/notifications/read
 * Single ya sari notifications ko read mark karta hai
 */
export async function markNotificationsRead(req, res, next) {
  try {
    const userId = toId(req.user._id || req.user.id);
    const { notificationId, bookingId } = req.body || {};

    const filter = { recipientId: userId, isRead: false };
    if (notificationId) filter._id = notificationId;
    if (bookingId) filter.bookingId = bookingId;

    await Notification.updateMany(filter, { $set: { isRead: true } });

    return res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
}
