# AI Video-to-Notes Generator (MERN + Gemini)

A runnable starter application with:
- React + Vite + Tailwind frontend
- Express + MongoDB/Mongoose backend
- JWT authentication and bcrypt password hashing
- YouTube transcript attempt via `youtube-transcript`
- Manual transcript fallback
- Audio upload transcription through Gemini
- Structured educational notes through Gemini API (`@google/genai`)
- PDF generation with PDFKit
- Per-user note history, viewing, deleting and PDF download

## Important video-link limitation

The app attempts to retrieve publicly available YouTube captions. This is not guaranteed:
captions may be disabled, unavailable, restricted, or blocked by YouTube. The app therefore
also supports pasting a transcript or uploading an audio file that you have the right to use.
Audio transcription uses Gemini and is subject to the model's file-size limits and API pricing.
Do not use this application to bypass access controls or download content without permission.

## Requirements
- Node.js 20+ recommended
- MongoDB Atlas account or local MongoDB
- Gemini API key from Google AI Studio

## 1. Backend setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: long random secret
- `GEMINI_API_KEY`: your secret Gemini API key
- `GEMINI_MODEL`: a Gemini model available to your API account that supports structured output (default: `gemini-3.5-flash-lite`)
- `CLIENT_ORIGIN`: frontend origin, normally `http://localhost:5173`

Then:

```bash
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

## 2. Frontend setup

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## 3. Use the app
1. Register an account.
2. Log in.
3. Paste a supported YouTube URL and click Generate.
4. If captions cannot be retrieved, paste a transcript or upload an audio file.
5. Open generated notes and download the PDF.

## 4. API routes

All `/api/notes` routes require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/notes/generate` | Generate notes from URL and/or transcript |
| POST | `/api/notes/transcribe` | Transcribe an uploaded audio file |
| GET | `/api/notes` | List current user's notes |
| GET | `/api/notes/:id` | Get one note |
| GET | `/api/notes/:id/pdf` | Generate and download PDF |
| DELETE | `/api/notes/:id` | Delete a note |

## 5. Security and production checklist
This is a learning project starter, not a fully audited production service.
Before public deployment:
- Use HTTPS and secure cookie-based authentication or carefully configure token storage.
- Add rate limiting, request-size limits, account verification and password reset.
- Restrict CORS to your deployed frontend domain.
- Add per-user quotas and Gemini API cost controls.
- Add background jobs for long videos and large transcripts.
- Add transcript chunking/map-reduce for long recordings.
- Store PDFs in durable object storage if you want pre-generated files.
- Validate all inputs and monitor provider/API failures.
- Review YouTube terms and the transcript provider's terms before enabling link extraction.
- Never commit `.env` or expose the Gemini API key in frontend code.

## Notes on long videos
The sample limits transcript size before sending it to the model. For long videos, implement
chunking (split transcript into timestamped sections, summarize each chunk, then combine
summaries) and consider asynchronous job processing. Do not simply raise the limit without
considering model context, latency and cost.
