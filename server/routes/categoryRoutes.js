import express from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
} from "../controllers/categoryController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/get", protect, getCategories);

// Admin routes
router.post(
  "/create",
  protect,
  authorizeRoles("admin"),
  createCategory,
);
router.patch(
  "/categories/:id",
  protect,
  authorizeRoles("admin"),
  updateCategory,
);

export default router;
