import mongoose from "mongoose";

const savedItemSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  kind: { type: String, enum: ["question-set", "answer"], required: true },
  payload: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true });

savedItemSchema.index({ owner: 1, kind: 1, createdAt: -1 });

export default mongoose.model("SavedItem", savedItemSchema);
