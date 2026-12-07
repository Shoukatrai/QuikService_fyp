import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/verificationMiddleware.js";
import {
  createSupportTicket,
  getMySupportTickets,
  getAllSupportTickets,
  updateSupportTicket,
} from "../controllers/supportController.js";

const router = express.Router();

router.post("/support/tickets", protect, createSupportTicket);
router.get("/support/tickets", protect, getMySupportTickets);
router.get(
  "/admin/support/tickets",
  protect,
  requireAdmin,
  getAllSupportTickets,
);
router.patch(
  "/admin/support/tickets/:ticketId",
  protect,
  requireAdmin,
  updateSupportTicket,
);

export default router;
