import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { deleteSaved, listSaved, saveItem } from "../controllers/savedController.js";

const router = Router();
router.get("/", requireAuth, listSaved);
router.post("/", requireAuth, saveItem);
router.delete("/:id", requireAuth, deleteSaved);
export default router;
