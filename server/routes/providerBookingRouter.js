import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getProviderBookings,
  updateBookingStatusByProvider,
} from "../controllers/providerBookingController.js";

const router = express.Router();

router.get("/bookings", protect, getProviderBookings);

router.patch(
  "/bookings/:bookingId/status",
  protect,
  updateBookingStatusByProvider,
);

export default router;
