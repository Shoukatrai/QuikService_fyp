import express from "express";

import {
  createBooking,
  getBookingById,
  getBookings,
  updateBookingStatus,
  cancelBookingByCustomer,
} from "../controllers/bookingController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", protect, authorizeRoles("customer"), createBooking);

router.get("/", protect, getBookings);

router.patch(
  "/:bookingId/cancel",
  protect,
  authorizeRoles("customer"),
  cancelBookingByCustomer,
);

router.patch(
  "/:bookingId/status",
  protect,
  authorizeRoles("provider", "admin"),
  updateBookingStatus,
);

router.get("/:id", protect, getBookingById);

export default router;
