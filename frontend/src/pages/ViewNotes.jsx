import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download, ArrowLeft } from "lucide-react";
import api from "../services/api";
import NotesContent from "../components/NotesContent";

export default function ViewNotes() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/notes/${id}`)
      .then(({ data }) => setNote(data.note))
      .catch(err => setError(err.response?.data?.message || "Could not load this note"));
  }, [id]);

  async function downloadPdf() {
    try {
      const response = await api.get(`/notes/${id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${(note?.videoTitle || "study-notes").replace(/[^a-z0-9-_ ]/gi, "").replace(/\s+/g, "-")}.pdf`;
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url);
    } catch { setError("Could not download PDF"); }
  }

  if (error) return <div className="rounded-xl bg-red-50 p-4 text-red-700">{error}<p><Link to="/" className="underline">Back to notes</Link></p></div>;
  if (!note) return <p className="text-slate-500">Loading notes...</p>;

  return <div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <Link to="/" className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/> All notes</Link>
      <button onClick={downloadPdf} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Download size={17}/> Download PDF</button>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <p className="mb-5 text-xs text-slate-400">Generated {new Date(note.createdAt).toLocaleString()}</p>
      <NotesContent notes={note.notes}/>
    </div>
  </div>;
}
