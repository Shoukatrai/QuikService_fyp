import express from "express";

import {
  createBooking,
  getBookings,
  updateBookingStatus,
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", protect, createBooking);
router.get("/", protect, getBookings);

router.patch("/:bookingId/status", protect, updateBookingStatus);

export default router;