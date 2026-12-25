import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  videoUrl: { type: String, default: "" },
  videoTitle: { type: String, default: "Untitled video" },
  transcript: { type: String, required: true },
  notes: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });

export default mongoose.model("Note", noteSchema);
