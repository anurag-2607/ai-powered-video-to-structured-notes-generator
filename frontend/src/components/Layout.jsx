import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { FilePlus2, Files, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navClass = ({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${isActive ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-slate-600 hover:bg-slate-100"}`;

  return <div className="min-h-screen">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900"><Sparkles className="text-indigo-600"/> AI Notes Studio</Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-slate-500 sm:inline">Hi, {user?.name}</span>
          <button onClick={() => { logout(); navigate("/login"); }} className="flex items-center gap-1 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100"><LogOut size={16}/> Logout</button>
        </div>
      </div>
    </header>
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[210px_1fr]">
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3">
        <nav className="grid gap-1">
          <NavLink to="/" end className={navClass}><Files size={17}/> My notes</NavLink>
          <NavLink to="/generate" className={navClass}><FilePlus2 size={17}/> Generate notes</NavLink>
        </nav>
      </aside>
      <main className="min-w-0"><Outlet/></main>
    </div>
  </div>;
}
