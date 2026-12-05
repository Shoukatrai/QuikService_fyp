import { Router } from "express";
import {
  getPublicServiceById,
  getPublicServices,
} from "../controllers/serviceController.js";
const router = Router();

// Public / Customer service browsing endpoints
router.get("/", getPublicServices);
router.get("/:id", getPublicServiceById);

export default router;
