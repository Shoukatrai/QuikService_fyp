import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  updateWorkingHours,
  changePassword,
} from "../controllers/settingsController.js";

const router = express.Router();

router.put("/providers/settings", protect, updateWorkingHours);
router.put("/profile/password", protect, changePassword);

export default router;
