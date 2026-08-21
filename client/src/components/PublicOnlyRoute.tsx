import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getSafeReturnPath } from "../utils/navigation";
import { AuthLoadingScreen } from "./AuthLoadingScreen";

export function PublicOnlyRoute() {
  const { isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <AuthLoadingScreen />;
  if (user) return <Navigate replace to={getSafeReturnPath(location.state)} />;

  return <Outlet />;
}
