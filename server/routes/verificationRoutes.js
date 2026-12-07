import express from "express";
import { protect } from "../middleware/authMiddleware.js"; // aapka existing JWT/cookie auth middleware
import {
  requireProvider,
  requireAdmin,
} from "../middleware/verificationMiddleware.js";
import {
  submitProviderVerification,
  getVerificationStatus,
  listProviderVerifications,
  reviewProviderVerification,
} from "../controllers/verificationController.js";

const router = express.Router();

// Provider endpoints
router.post(
  "/providers/verification",
  protect,
  requireProvider,
  submitProviderVerification,
);
router.get(
  "/providers/verification/status",
  protect,
  requireProvider,
  getVerificationStatus,
);

// Admin endpoints
router.get(
  "/admin/verifications",
  protect,
  requireAdmin,
  listProviderVerifications,
);
router.patch(
  "/admin/verifications/:userId",
  protect,
  requireAdmin,
  reviewProviderVerification,
);

export default router;
