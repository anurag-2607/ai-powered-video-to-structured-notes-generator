import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import videoRoutes from './routes/videoRoutes.js'; // 1. Import video routes

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes); // 2. Mount video endpoints

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'active', message: 'AI Video-to-Notes API Engine active.' });
});

app.listen(PORT, () => {
  console.log(`Backend server active on http://localhost:${PORT}`);
});