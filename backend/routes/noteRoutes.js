import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  audioUpload, createNote, deleteNote, downloadPdf, getNote, listNotes, transcribe
} from "../controllers/noteController.js";

const router = Router();
router.use(authMiddleware);
router.post("/generate", createNote);
router.post("/transcribe", audioUpload.single("audio"), transcribe);
router.get("/", listNotes);
router.get("/:id/pdf", downloadPdf);
router.get("/:id", getNote);
router.delete("/:id", deleteNote);
export default router;
