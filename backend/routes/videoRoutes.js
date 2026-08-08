import express from 'express';
import {
  getVideos,
  getVideoById,
  createVideo,
  updateVideoNotes,
  deleteVideo
} from '../controllers/videoController.js';

const router = express.Router();

router.get('/', getVideos);
router.get('/:id', getVideoById);
router.post('/', createVideo);
router.put('/:id/notes', updateVideoNotes);
router.delete('/:id', deleteVideo);

export default router;