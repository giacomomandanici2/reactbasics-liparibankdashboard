import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";
import {
  selectAuthLoading,
  selectIsAuthenticated,
} from "../../store/slices/authSlice";

export function ProtectedRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const location = useLocation();

  // ProtectedRoute controlla lo stato Redux: se è in caricamento mostra "Caricamento...", se non è autenticato reindirizza a /login salvando la posizione di origine in location.state, altrimenti renderizza il figlio tramite <Outlet />

  if (isLoading) return <div>Caricamento...</div>;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />; // 
  }
  return <Outlet />;
}
