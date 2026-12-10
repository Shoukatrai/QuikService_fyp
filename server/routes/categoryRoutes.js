import express from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  getAllActiveCategories,
} from "../controllers/categoryController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/all", getAllActiveCategories); // landing page

// Admin routes
router.get("/get", protect, authorizeRoles("admin"), getCategories);
router.post("/create", protect, authorizeRoles("admin"), createCategory);
router.patch("/:id", protect, authorizeRoles("admin"), updateCategory);

export default router;
