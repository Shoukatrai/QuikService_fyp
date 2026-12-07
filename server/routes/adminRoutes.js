import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/verificationMiddleware.js";
import {
  getVerificationRequests,
  approveProviderVerification,
  rejectProviderVerification,
  getAllProviders,
  updateProviderVerification,
} from "../controllers/admin/adminVerificationController.js";

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/verifications", getVerificationRequests);
router.get("/providers/pending", (req, res, next) => {
  req.query.status = req.query.status || "pending";
  return getVerificationRequests(req, res, next);
});

router.patch("/verifications/:providerId/approve", approveProviderVerification);
router.patch("/verifications/:providerId/reject", rejectProviderVerification);
router.get("/providers", getAllProviders);
router.patch("/providers/:providerId/verification", updateProviderVerification);
export default router;
