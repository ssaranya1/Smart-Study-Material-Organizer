import crypto from "crypto";
import Material from "../models/Material.js";

function publicMaterial(item) {
  return {
    id: item._id, title: item.title, semester: item.semester, department: item.department,
    subject: item.subject, unit: item.unit, topic: item.topic, description: item.description,
    fileName: item.fileName, fileSize: item.fileSize, hash: item.hash, shared: item.shared,
    uploader: item.uploader, date: item.createdAt?.toISOString().slice(0, 10),
    dataUrl: item.dataBase64 ? `data:${item.mimeType || "application/pdf"};base64,${item.dataBase64}` : undefined,
  };
}

export async function listMyMaterials(req, res, next) {
  try {
    const items = await Material.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ materials: items.map(publicMaterial) });
  } catch (error) { next(error); }
}

export async function listSharedMaterials(req, res, next) {
  try {
    const items = await Material.find({ shared: true }).populate("owner", "name").sort({ createdAt: -1 });
    res.json({ materials: items.map((item) => ({ ...publicMaterial(item), uploader: item.owner?.name || item.uploader })) });
  } catch (error) { next(error); }
}

export async function uploadMaterial(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a PDF file to upload." });
    const fields = req.body;
    for (const key of ["title", "semester", "department", "subject", "unit", "topic"]) {
      if (!fields[key]?.trim()) return res.status(400).json({ message: `The ${key} field is required.` });
    }
    const hash = crypto.createHash("sha256").update(req.file.buffer).digest("hex");
    const existing = await Material.findOne({ owner: req.user._id, hash });
    if (existing && fields.allowDuplicate !== "true") return res.status(409).json({ message: "This PDF is already in your library.", duplicateId: existing._id });
    const item = await Material.create({
      owner: req.user._id, title: fields.title.trim(), semester: fields.semester,
      department: fields.department, subject: fields.subject, unit: fields.unit,
      topic: fields.topic.trim(), description: fields.description?.trim() || "",
      fileName: req.file.originalname, fileSize: req.file.size, mimeType: req.file.mimetype,
      hash, dataBase64: req.file.buffer.toString("base64"), shared: fields.share === "true",
      uploader: req.user.name,
    });
    res.status(201).json({ material: publicMaterial(item) });
  } catch (error) { next(error); }
}

export async function deleteMaterial(req, res, next) {
  try {
    const item = await Material.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Material not found." });
    res.status(204).end();
  } catch (error) { next(error); }
}
