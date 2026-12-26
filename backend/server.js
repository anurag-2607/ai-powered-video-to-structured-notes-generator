import "dotenv/config";

import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;
const defaultOrigins = [
  "https://ai-powered-video-to-structured-note.vercel.app",
  "http://localhost:5173"
];
const envOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map(origin => origin.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, ""))
  .filter(Boolean);
const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

const corsOptions = {
  origin(origin, callback) {
    const normalized = origin ? origin.replace(/\/+$/, "") : "";
    if (!origin || allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    console.warn(`CORS blocked origin: ${origin} (allowed: ${allowedOrigins.join(", ")})`);
    return callback(null, false);
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
};

app.set("trust proxy", 1);

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));

app.get("/", (_req, res) => res.json({ status: "ok", service: "ai-notes-api" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }
  res.status(err.status || 500).json({
    message: err.expose || (err.status && err.status < 500) ? err.message : "Internal server error"
  });
});

await connectDB();

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
