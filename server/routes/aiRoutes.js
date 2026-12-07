// routes/aiRoutes.js
import express from "express";
import { askQuikitAssistant, testGemini } from "../controllers/aiController.js";

const router = express.Router();

router.post("/quikit", askQuikitAssistant);
router.get("/test-gemini", testGemini);

export default router;
