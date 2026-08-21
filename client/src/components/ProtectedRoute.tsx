import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthLoadingScreen } from "./AuthLoadingScreen";

export function ProtectedRoute() {
  const { isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <AuthLoadingScreen />;
  if (!user) return <Navigate replace to="/login" state={{ from: location.pathname }} />;

  return <Outlet />;
}
