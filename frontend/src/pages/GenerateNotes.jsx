import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileUp, Sparkles } from "lucide-react";
import api from "../services/api";

export default function GenerateNotes() {
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [audio, setAudio] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleAudioTranscription() {
    if (!audio) return;
    const body = new FormData();
    body.append("audio", audio);
    const { data } = await api.post("/notes/transcribe", body);
    setTranscript(data.transcript);
    setMessage("Audio transcribed. Review the transcript, then generate notes.");
  }

  async function generate(e) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      let finalTranscript = transcript.trim();
      if (audio && !finalTranscript) {
        const body = new FormData(); body.append("audio", audio);
        const { data } = await api.post("/notes/transcribe", body);
        finalTranscript = data.transcript;
      }
      const { data } = await api.post("/notes/generate", { videoUrl, transcript: finalTranscript });
      navigate(`/notes/${data.note.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Generation failed. Check the backend and try again.");
    } finally { setBusy(false); }
  }

  return <div className="mx-auto max-w-3xl">
    <h1 className="text-2xl font-bold">Generate study notes</h1>
    <p className="mt-1 text-sm text-slate-500">Start with a supported YouTube link, transcript, or audio recording.</p>
    <form onSubmit={generate} className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <label className="block text-sm font-semibold">Video URL <span className="font-normal text-slate-400">(YouTube link)</span>
        <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal outline-none focus:border-indigo-500"/>
      </label>
      <div className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">or use a transcript / audio</div>
      <label className="block text-sm font-semibold">Transcript
        <textarea value={transcript} onChange={e => setTranscript(e.target.value)} rows="9" placeholder="Paste the video transcript here if captions cannot be retrieved..." className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal outline-none focus:border-indigo-500"/>
      </label>
      <label className="block text-sm font-semibold">Audio file <span className="font-normal text-slate-400">(optional, max 24 MB)</span>
        <div className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600"><FileUp size={20}/><input type="file" accept="audio/*" onChange={e => setAudio(e.target.files?.[0] || null)}/></div>
      </label>
      {audio && <button type="button" onClick={async () => { setError(""); setMessage(""); try { await handleAudioTranscription(); } catch (e) { setError(e.response?.data?.message || "Transcription failed"); } }} className="rounded-lg border px-3 py-2 text-sm font-medium">Transcribe audio first</button>}
      {message && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"><Sparkles size={18}/>{busy ? "Generating notes..." : "Generate notes"}</button>
      <p className="text-xs leading-5 text-slate-400">YouTube captions are not available for every video. If extraction fails, paste a transcript or upload audio you are authorized to process.</p>
    </form>
  </div>;
}
