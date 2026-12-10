// routes/reviewRoutes.js
import express from "express";
import {
  createReview,
  getMyReviews,
  getReviewByBooking,
  getProviderReviews,
  updateReview,
  deleteReview,
  getProviderMyReviews,
  replyToReview,
} from "../controllers/reviewController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createReview);
router.get("/my", protect, getMyReviews);
router.get("/booking/:bookingId", protect, getReviewByBooking);
router.get("/provider/:providerId", protect, getProviderReviews);
router.patch("/:id", protect, authorizeRoles("customer"), updateReview);
router.delete("/:id", protect, authorizeRoles("customer"), deleteReview);

router.get(
  "/provider",
  protect,
  authorizeRoles("provider"),
  getProviderMyReviews,
);
router.post(
  "/provider/:id/reply",
  protect,
  authorizeRoles("provider"),
  replyToReview,
);
router.patch(
  "/provider/:id/reply",
  protect,
  authorizeRoles("provider"),
  replyToReview,
);
export default router;
