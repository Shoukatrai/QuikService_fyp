import { Router } from "express";
import {
  getMyConversations,
  getMyNotifications,
  markBookingMessagesRead,
  markNotificationsRead,
  openBookingChat,
  sendBookingMessage,
} from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/conversations", protect, getMyConversations); // customer / provider all chats
router.get("/booking/:bookingId", protect, openBookingChat);
router.post("/booking/:bookingId/messages", protect, sendBookingMessage);
router.patch("/booking/:bookingId/read", protect, markBookingMessagesRead);

// Notifications
router.get("/notifications", protect, getMyNotifications);
router.patch("/notifications/read", protect, markNotificationsRead);

export default router;
