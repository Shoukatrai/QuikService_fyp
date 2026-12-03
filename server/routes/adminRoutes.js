import express from "express";
import { getAdminProviders, updateProviderVerification } from "../controllers/adminProviderController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/providers", protect, authorizeRoles("admin"), getAdminProviders);
router.patch(
  "/providers/:id/verification",
  protect,
  authorizeRoles("admin"),
  updateProviderVerification,
);

export default router;
