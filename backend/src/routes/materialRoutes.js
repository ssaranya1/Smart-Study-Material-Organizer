import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { deleteMaterial, listMyMaterials, listSharedMaterials, uploadMaterial } from "../controllers/materialController.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => file.mimetype === "application/pdf" ? cb(null, true) : cb(new Error("Only PDF files are allowed.")),
});

router.get("/", requireAuth, listMyMaterials);
router.get("/shared", requireAuth, listSharedMaterials);
router.post("/", requireAuth, upload.single("file"), uploadMaterial);
router.delete("/:id", requireAuth, deleteMaterial);
export default router;
