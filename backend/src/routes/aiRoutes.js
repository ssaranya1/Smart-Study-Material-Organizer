import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { chat, generateAnswer } from "../controllers/aiController.js";

const router = Router();
router.post("/chat", requireAuth, chat);
router.post("/answer", requireAuth, generateAnswer);
export default router;
