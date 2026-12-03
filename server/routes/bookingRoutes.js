import express from "express";

import {
  getBookings,
  updateBookingStatus,
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getBookings);

router.patch("/:bookingId/status", protect, updateBookingStatus);

export default router;