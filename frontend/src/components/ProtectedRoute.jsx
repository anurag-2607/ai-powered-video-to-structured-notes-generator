import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, checking } = useAuth();
  if (checking) return <div className="p-10 text-center">Checking session...</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
