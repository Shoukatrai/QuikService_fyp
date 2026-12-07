import express from "express";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.patch("/profile", protect, updateProfile);

router.get("/providers/profile", protect, getProfile);
router.put("/providers/profile", protect, updateProfile);
router.patch("/providers/profile", protect, updateProfile);

export default router;
