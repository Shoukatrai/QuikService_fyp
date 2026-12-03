import express from "express";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  createMyService,
  getMyServices,
  updateMyService,
} from "../controllers/providerServiceController.js";

const router = express.Router();

router.use(protect, authorizeRoles("provider", "seller"));

router.get("/services", getMyServices);
router.post("/services", createMyService);
router.patch("/services/:id", updateMyService);

export default router;
