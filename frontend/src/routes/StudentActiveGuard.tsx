import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

const StudentActiveGuard = ({ children }: Props) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Verificando estado…</p>;
  }

  // Solo aplica para alumnos
  if (user?.role === 'ALUMNO') {
    // Si no está activo en un grupo, redirigir a unirse (a menos que ya esté ahí)
    if (user.grupo_estado !== 'ACTIVO' && location.pathname !== '/dashboard/mi-grupo/unirse') {
      return <Navigate to="/dashboard/mi-grupo/unirse" replace />;
    }
  }

  return <>{children}</>;
};

export default StudentActiveGuard;
