import { Router } from "express";
import {
  createService,
  deleteService,
  getAllServices,
  getPublicServiceById,
  getPublicServices,
  updateService,
  updateStatus,
} from "../controllers/serviceController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
const router = Router();

router.get("/all", getAllServices); // landing page
router.get("/:id", protect, getPublicServiceById);
router.get("/", protect, authorizeRoles("provider"), getPublicServices);
router.post("/create", protect, authorizeRoles("provider"), createService);
router.patch(
  "/updateStatus/:id",
  protect,
  authorizeRoles("provider"),
  updateStatus,
);
router.patch("/update/:id", protect, authorizeRoles("provider"), updateService);
router.delete(
  "/delete/:id",
  protect,
  authorizeRoles("provider"),
  deleteService,
);
export default router;
