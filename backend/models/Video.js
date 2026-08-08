import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  videoUrl: { type: String, required: true },
  transcript: [{ start: Number, end: Number, text: String }],
  markdownNotes: { type: String, default: '' },
  status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'completed' }
}, { timestamps: true });

export default mongoose.model('Video', videoSchema);