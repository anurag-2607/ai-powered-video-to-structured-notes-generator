import mongoose from "mongoose";
import multer from "multer";
import Note from "../models/Note.js";
import { generateNotes, transcribeAudio } from "../services/aiService.js";
import { getTranscriptFromVideoUrl } from "../services/transcriptService.js";
import { streamNotesPdf } from "../services/pdfService.js";

export const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 24 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("audio/")) {
      const err = new Error("Please upload an audio file");
      err.status = 400;
      err.expose = true;
      return cb(err);
    }
    cb(null, true);
  }
});

export async function transcribe(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "Audio file is required" });
    const transcript = await transcribeAudio(req.file);
    return res.json({ transcript });
  } catch (error) {
    next(error);
  }
}

export async function createNote(req, res, next) {
  try {
    const { videoUrl = "", transcript: suppliedTranscript = "" } = req.body;
    let transcript = suppliedTranscript.trim();
    let videoTitle = "User-provided transcript";

    if (!transcript && videoUrl) {
      const result = await getTranscriptFromVideoUrl(videoUrl);
      transcript = result.transcript;
      videoTitle = result.videoTitle;
    }

    if (!transcript) {
      return res.status(400).json({ message: "Provide a video URL with available captions or paste a transcript" });
    }
    if (transcript.length < 30) {
      return res.status(400).json({ message: "Transcript is too short to generate useful notes" });
    }

    const notes = await generateNotes(transcript);
    const note = await Note.create({
      userId: req.user.id,
      videoUrl,
      videoTitle: notes.title || videoTitle,
      transcript,
      notes
    });

    return res.status(201).json({
      message: "Notes generated",
      note: {
        id: note._id,
        videoTitle: note.videoTitle,
        notes: note.notes,
        createdAt: note.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listNotes(req, res, next) {
  try {
    const notes = await Note.find({ userId: req.user.id })
      .select("videoTitle videoUrl createdAt")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ notes: notes.map(n => ({ id: n._id, videoTitle: n.videoTitle, videoUrl: n.videoUrl, createdAt: n.createdAt })) });
  } catch (error) { next(error); }
}

export async function getNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid note ID" });
    const note = await Note.findOne({ _id: req.params.id, userId: req.user.id });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ note: { id: note._id, videoTitle: note.videoTitle, videoUrl: note.videoUrl, notes: note.notes, createdAt: note.createdAt } });
  } catch (error) { next(error); }
}

export async function downloadPdf(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid note ID" });
    const note = await Note.findOne({ _id: req.params.id, userId: req.user.id });
    if (!note) return res.status(404).json({ message: "Note not found" });
    streamNotesPdf(note.notes, res);
  } catch (error) { next(error); }
}

export async function deleteNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid note ID" });
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted" });
  } catch (error) { next(error); }
}
