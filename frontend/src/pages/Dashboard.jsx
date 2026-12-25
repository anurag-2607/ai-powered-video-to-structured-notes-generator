import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Plus, Trash2 } from "lucide-react";
import api from "../services/api";

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try { const { data } = await api.get("/notes"); setNotes(data.notes); }
    catch (err) { setError(err.response?.data?.message || "Could not load notes"); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm("Delete this note?")) return;
    try { await api.delete(`/notes/${id}`); setNotes(current => current.filter(n => n.id !== id)); }
    catch (err) { setError(err.response?.data?.message || "Delete failed"); }
  }

  return <div>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold">My notes</h1><p className="mt-1 text-sm text-slate-500">Your saved AI-generated study material.</p></div>
      <Link to="/generate" className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"><Plus size={17}/> Generate notes</Link>
    </div>
    {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="text-slate-500">Loading notes...</p> : notes.length === 0 ?
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><FileText className="mx-auto text-slate-400" size={34}/><h2 className="mt-3 font-semibold">No notes yet</h2><p className="mt-1 text-sm text-slate-500">Generate your first set of notes from a video.</p><Link to="/generate" className="mt-4 inline-block font-semibold text-indigo-600">Get started</Link></div> :
      <div className="grid gap-3">
        {notes.map(note => <div key={note.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><FileText/></div>
          <Link to={`/notes/${note.id}`} className="min-w-0 flex-1"><h2 className="truncate font-semibold">{note.videoTitle}</h2><p className="text-xs text-slate-500">{new Date(note.createdAt).toLocaleString()}</p></Link>
          <button title="Delete note" onClick={() => remove(note.id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={18}/></button>
        </div>)}
      </div>}
  </div>;
}
