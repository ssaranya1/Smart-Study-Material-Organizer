import mongoose from "mongoose";

const materialSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true },
  semester: { type: String, required: true },
  department: { type: String, required: true },
  subject: { type: String, required: true },
  unit: { type: String, required: true },
  topic: { type: String, required: true },
  description: { type: String, default: "" },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  mimeType: { type: String, default: "application/pdf" },
  hash: { type: String, required: true },
  dataBase64: { type: String, required: true },
  shared: { type: Boolean, default: false },
  uploader: { type: String, default: "You" },
}, { timestamps: true });

materialSchema.index({ owner: 1, hash: 1 });
materialSchema.index({ subject: 1, semester: 1, shared: 1 });

export default mongoose.model("Material", materialSchema);
