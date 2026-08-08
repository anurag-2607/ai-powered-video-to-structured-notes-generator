import Video from '../models/Video.js';

// Get all videos for a user
export const getVideos = async (req, res) => {
  try {
    const { userId } = req.query;
    const query = userId ? { user: userId } : {};
    const videos = await Video.find(query).sort({ createdAt: -1 });
    res.status(200).json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single video details
export const getVideoById = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: 'Video asset not found' });
    res.status(200).json(video);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register & process new video stream
export const createVideo = async (req, res) => {
  try {
    const { title, videoUrl, userId } = req.body;

    if (!title || !videoUrl || !userId) {
      return res.status(400).json({ message: 'Title, Video URL, and User ID are required' });
    }

    // Default mock transcript & starter notes for initial intake processing
    const sampleTranscript = [
      { start: 0, end: 8, text: "Welcome to this specialized technical session on scalable design patterns." },
      { start: 9, end: 18, text: "Today we are analyzing how memory allocation works under low-level resource environments." },
      { start: 19, end: 27, text: "Understanding these layers helps prevent stack overflows and leak configurations." },
      { start: 28, end: 38, text: "First, let's examine the difference between stack and heap memory operations." }
    ];

    const sampleNotes = `# Study Notes: ${title}\n\n## Overview [00:00]\nIngested from source: ${videoUrl}\n\n## Core Highlights\n* Memory Allocation Analysis **[00:09]**\n* Stack vs Heap Operations **[00:28]**`;

    const video = await Video.create({
      user: userId,
      title,
      videoUrl,
      transcript: sampleTranscript,
      markdownNotes: sampleNotes,
      status: 'completed'
    });

    res.status(201).json(video);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Save edited Markdown notes
export const updateVideoNotes = async (req, res) => {
  try {
    const { markdownNotes } = req.body;
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { markdownNotes },
      { new: true }
    );
    if (!video) return res.status(404).json({ message: 'Video not found' });
    res.status(200).json(video);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete video resource
export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findByIdAndDelete(req.params.id);
    if (!video) return res.status(404).json({ message: 'Video not found' });
    res.status(200).json({ message: 'Video stream and notes deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};