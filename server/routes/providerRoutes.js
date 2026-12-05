import express from "express";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  createService,
  getMyServices,
  updateMyService,
} from "../controllers/providerServiceController.js";

const router = express.Router();

router.use(protect, authorizeRoles("provider"));

router.get("/services", getMyServices);
router.post("/create", createService);
router.patch("/services/:id", updateMyService);

export default router;
