import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not complete request");
    } finally { setBusy(false); }
  }

  return <div className="grid min-h-screen place-items-center px-4 py-10">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-6 text-center">
        <div className="text-sm font-semibold text-indigo-600">AI NOTES STUDIO</div>
        <h1 className="mt-2 text-2xl font-bold">{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-slate-500">Turn video lessons into structured study notes.</p>
      </div>
      {isRegister && <label className="mb-4 block text-sm font-medium">Name<input required maxLength="80" value={form.name} onChange={e => setForm({...form, name:e.target.value})} className="mt-1 w-full rounded-xl border p-3" /></label>}
      <label className="mb-4 block text-sm font-medium">Email<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} className="mt-1 w-full rounded-xl border p-3" /></label>
      <label className="mb-4 block text-sm font-medium">Password<input required minLength="8" type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} className="mt-1 w-full rounded-xl border p-3" /></label>
      {error && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy ? "Please wait..." : isRegister ? "Create account" : "Login"}</button>
      <p className="mt-5 text-center text-sm text-slate-500">{isRegister ? "Already registered?" : "New here?"} <Link className="font-semibold text-indigo-600" to={isRegister ? "/login" : "/register"}>{isRegister ? "Login" : "Create account"}</Link></p>
    </form>
  </div>;
}
